# 链接

https://huggingface.co/docs/

## Chat Templates（对话模板）

来源：[Hugging Face Transformers — Chat templates](https://huggingface.co/docs/transformers/chat_templating)；整理日期：2026-10-18。

### 核心原理

因果语言模型的底层任务始终是**续写 token 序列**。聊天中的 `role`、`content` 要先通过模板转换成包含角色和消息边界的文本，再编码为 token ID：

```text
messages → chat template → 格式化文本 → tokenizer → token IDs → 模型续写
```

模板必须匹配模型的训练格式。即使来自相同基座，Mistral Instruct 与 Zephyr 也分别使用 `[INST]…[/INST]`、`<|user|>` / `<|assistant|>` 等不同标记，不能随意混用。

### 输入与常用参数

输入是消息字典列表；常用角色为 `system`（行为要求）、`user`（用户）、`assistant`（模型）。具体支持哪些角色取决于模型模板。

```python
messages = [
    {"role": "system", "content": "用中文简洁回答。"},
    {"role": "user", "content": "什么是注意力机制？"},
]
```

使用 `tokenizer.apply_chat_template(messages, ...)`：

| 参数                            | 用途                                   |
| ----------------------------- | ------------------------------------ |
| `tokenize=False`              | 返回文本，方便检查实际格式                        |
| `tokenize=True`               | 直接编码，避免再次分词时重复添加特殊 token             |
| `return_tensors="pt"`         | 返回 PyTorch 张量                        |
| `return_dict=True`            | 返回可通过 `**inputs` 传入生成方法的字典结构         |
| `add_generation_prompt=True`  | 在末尾添加 assistant 开头，准备生成新回复；是否生效取决于模板 |
| `continue_final_message=True` | 去掉末条消息的结束边界，继续写这条消息                  |

### 推理示例

以下示例需要相应模型权重和足够显存；使用 `device_map="auto"` 需要安装 Accelerate。

```python
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

model_id = "HuggingFaceH4/zephyr-7b-beta"
tokenizer = AutoTokenizer.from_pretrained(model_id)
model = AutoModelForCausalLM.from_pretrained(
    model_id, device_map="auto", dtype=torch.bfloat16
)

# 先查看文本，理解模板加了什么。
print(tokenizer.apply_chat_template(
    messages, tokenize=False, add_generation_prompt=True
))

inputs = tokenizer.apply_chat_template(
    messages,
    tokenize=True,
    add_generation_prompt=True,
    return_dict=True,
    return_tensors="pt",
).to(model.device)

outputs = model.generate(**inputs, max_new_tokens=128)
# 对此类 decoder-only 模型，输出包含输入；切掉输入后只解码新回复。
new_tokens = outputs[0, inputs["input_ids"].shape[-1]:]
print(tokenizer.decode(new_tokens, skip_special_tokens=True))
```

#### 推理代码详解

这段示例的数据流是：

```text
messages（角色 + 内容）
  → 套用模型的对话模板
  → 编码为输入张量 inputs
  → generate 生成完整序列 outputs
  → 截取新生成的 new_tokens
  → decode 得到回答文本
```

##### 1. 加载分词器和模型

`AutoTokenizer` 根据仓库配置加载对应分词器，负责文本与 token ID 的转换，并提供该模型的对话模板。`AutoModelForCausalLM` 根据模型配置选择具体架构，加载用于预测下一个 token 的语言模型。

`from_pretrained(model_id)` 从指定仓库加载相应配置和文件，已有本地缓存时可复用缓存。其中 `model_id` 是模型仓库标识。

| 加载参数 | 作用与注意点 |
| --- | --- |
| `device_map="auto"` | 自动安排模型各部分所在设备，可能涉及多张 GPU 或 CPU 等卸载位置；依赖 Accelerate |
| `dtype=torch.bfloat16` | 使用 BF16 浮点精度加载模型，权重内存通常比 FP32 少；运行支持取决于硬件 |

`torch` 在这里直接提供了 `torch.bfloat16`。精度设置作用于模型权重和相关浮点计算；**token ID 仍是整数**，因为它表示词表中的编号。

##### 2. 查看模板生成的文本

```python
print(tokenizer.apply_chat_template(
    messages, tokenize=False, add_generation_prompt=True
))
```

`tokenize=False` 只返回格式化文本，不执行模型推理。以前文 `messages` 为例，Zephyr 的模板结果大致如下：

```text
<|system|>
用中文简洁回答。</s>
<|user|>
什么是注意力机制？</s>
<|assistant|>
```

角色标记和结束标记帮助模型识别对话结构。`add_generation_prompt=True` 在末尾留下 assistant 的开头，**模型从这个位置开始续写回答正文**。这一步适合检查模板是否符合预期。

##### 3. 构造输入张量并放到设备上

```python
inputs = tokenizer.apply_chat_template(
    messages,
    tokenize=True,
    add_generation_prompt=True,
    return_dict=True,
    return_tensors="pt",
).to(model.device)
```

这里 `tokenize=True` 将模板生成的文本编码成 token ID；`return_dict=True` 返回字典式对象；`return_tensors="pt"` 让其中的数值以 PyTorch 张量表示。

典型输入包含两个字段，具体字段取决于分词器配置：

| 字段 | 含义 |
| --- | --- |
| `input_ids` | 输入 token 的整数编号 |
| `attention_mask` | 常见形式中，`1` 表示有效输入，`0` 表示 padding；它用于标明有效位置，不是模型计算出的注意力权重 |

假设完整对话编码后有 `L` 个 token：

```text
inputs["input_ids"].shape = [1, L]
                            ↑  ↑
                          批大小 输入长度
```

多条消息共同组成一个对话样本，所以这里批大小为 `1`；`L` 同时包含正文和模板加入的控制 token。

`.to(model.device)` 将输入张量移到模型的输入设备。若模型被自动分配到多个设备，后续计算由相应的分发机制协调；不能据此认为整个模型都在一个设备上。

##### 4. 生成新 token

```python
outputs = model.generate(**inputs, max_new_tokens=128)
```

`**inputs` 是 Python 的关键字参数解包。假设输入只有 `input_ids` 和 `attention_mask`，等价于：

```python
outputs = model.generate(
    input_ids=inputs["input_ids"],
    attention_mask=inputs["attention_mask"],
    max_new_tokens=128,
)
```

模型逐步生成 token，并将已生成内容作为后续生成的上下文。`max_new_tokens=128` 限制新增 token 数，不包含原输入；token 数也不等于汉字数或单词数。遇到结束条件时可以提前停止。示例没有显式指定采样策略，生成行为还受模型生成配置影响。

对于本例的 decoder-only 模型，在当前默认返回方式下，输出保留输入前缀。若实际新增了 `G` 个 token：

```text
inputs["input_ids"].shape = [1, L]
outputs.shape            = [1, L + G]
outputs[0]               = 输入 token + 新生成 token
```

##### 5. 截取回答部分

```python
new_tokens = outputs[0, inputs["input_ids"].shape[-1]:]
```

可以拆成三步理解：

```python
input_length = inputs["input_ids"].shape[-1]  # 最后一维：输入长度 L
full_sequence = outputs[0]                  # 第一个样本的完整序列
new_tokens = full_sequence[input_length:]   # 从 L 开始，只保留新增部分
```

用虚构的 token ID 举例：

```text
输入：       [11, 22, 33, 44]
完整输出：   [11, 22, 33, 44, 55, 66, 77]
输入长度：   4
切片 [4:]：                 [55, 66, 77]
```

若直接解码 `outputs[0]`，system 消息、用户问题等输入也会一起出现在结果中。

##### 6. 解码为可读文字

```python
print(tokenizer.decode(new_tokens, skip_special_tokens=True))
```

`decode` 把 token ID 转回文本；`skip_special_tokens=True` 跳过被分词器登记为特殊 token 的标记，使显示结果更干净。

这与切掉输入是两个独立操作：

| 操作 | 作用 |
| --- | --- |
| `outputs[0, L:]` | 去掉输入前缀，只保留新生成内容 |
| `skip_special_tokens=True` | 解码时隐藏特殊 token，不会自动删除用户问题等普通文本 |

可以通过变量名记忆各阶段的数据：`messages` 是结构化对话，`inputs` 是模型输入张量，`outputs` 是完整输出序列，`new_tokens` 是其中新增的回答部分。

### 新回复与预填充的区别

`add_generation_prompt` 表示“接下来由 assistant 开始一条回复”；`continue_final_message` 表示“接着最后一条消息写”。**两者不能同时启用。** [参数说明](https://huggingface.co/docs/transformers/chat_templating#continue_final_message)

预填充（prefill）可以指定回复前缀，例如让模型接着补全 JSON；它本身不保证生成合法 JSON：

```python
prefill = [
    {"role": "user", "content": "用 JSON 给出一个城市名。"},
    {"role": "assistant", "content": '{"city": "'},
]
inputs = tokenizer.apply_chat_template(
    prefill,
    tokenize=True,
    continue_final_message=True,
    return_dict=True,
    return_tensors="pt",
).to(model.device)
outputs = model.generate(**inputs, max_new_tokens=32)
```

当前文档还支持传字段名，如 `continue_final_message="reasoning_content"`，续写独立的推理字段。该字段必须存在于末条消息中，并被模板引用；使用时需核对安装版本和具体模型模板。

`TextGenerationPipeline` 默认开启新回复；若末条消息角色为 `assistant`，默认将其视为预填充，改用续写模式。[Pipeline 行为](https://huggingface.co/docs/transformers/chat_templating#continue_final_message)

### 训练预处理与易错点

训练样本通常包含完整问答，预处理时设置 `add_generation_prompt=False`；例如：

```python
# dataset 的 messages 列包含每条样本的完整对话。
dataset = dataset.map(lambda row: {
    "text": tokenizer.apply_chat_template(
        row["messages"], tokenize=False, add_generation_prompt=False
    )
})
```

若先生成文本、再单独分词，必须避免重复加入 BOS/EOS 等特殊 token：

```python
text = tokenizer.apply_chat_template(messages, tokenize=False)
inputs = tokenizer(text, add_special_tokens=False, return_tensors="pt")
```

模板只负责对话格式；训练中的 labels、padding 和是否只对 assistant 部分计算 loss，还需要训练流程另行处理。训练预处理方式见[原文](https://huggingface.co/docs/transformers/chat_templating#model-training)。

实用检查顺序：先用 `tokenize=False` 看边界和角色，再确认是新回复还是预填充，最后检查是否重复添加了特殊 token。

## Writing a Chat Template（编写对话模板）

来源：[Hugging Face — Writing a chat template](https://huggingface.co/docs/transformers/chat_templating_writing)；整理日期：2026-10-18。下文示例用于理解模板机制，具体标记与布局仍须匹配模型的训练格式。

### 模板是什么，什么时候需要修改

对话模板是存放在 `tokenizer.chat_template` 中的 Jinja 模板。`apply_chat_template()` 用它把结构化消息渲染成文本，再按参数决定是否编码为 token ID。

```text
messages + 模板变量 → Jinja 渲染 → 文本 → 分词 → token IDs
```

使用已有聊天模型时，优先查看并复用原模板：

```python
print(tokenizer.chat_template)
```

只有在补齐缺失模板、修复格式错误或为自己的训练数据定义格式时，才需要编写模板。模板可以描述格式，但不能仅靠改变标记就让模型学会一种新协议。

### Jinja 语法速查

Jinja 的语法类似 Python，但它是一种生成文本的模板语言。[Jinja 语法参考](https://jinja.palletsprojects.com/en/stable/templates/)

| 写法                                        | 含义                  |
| ----------------------------------------- | ------------------- |
| `{{ expression }}`                        | 将表达式结果写入输出文本        |
| `{% for item in messages %}…{% endfor %}` | 循环处理消息              |
| `{% if condition %}…{% endif %}`          | 条件分支                |
| `{# comment #}`                           | 注释，不写入输出            |
| `item['role']`                            | 读取字典字段              |
| `loop.index0` / `loop.first`              | 从 0 开始的循环索引 / 是否第一轮 |
| `value ~ other`                           | 将值转成字符串后拼接          |
| `value\|trim` / `value\|lower`            | 通过过滤器去除首尾空白 / 转小写   |
| `value is string` / `value is defined`    | 判断是否为字符串 / 是否已定义    |

#### 空格和换行也是输出的一部分

模板源码的缩进、空行可能进入输出。`-` 用于去掉语法标记外侧的空白：

| 写法 | 清理的位置 |
| --- | --- |
| `{%- ... %}` / `{{- ... }}` | 标记左侧的空白 |
| `{% ... -%}` / `{{ ... -}}` | 标记右侧的空白 |

表达式中显式写出的 `'\n'` 则用于主动插入换行。源码缩进和最终文本布局应分开考虑；不要随意对消息内容使用 `trim`，以免删去代码缩进等有意义的空白。

### 一个文本对话模板示例

以下示例采用 `<|角色|>` 与 `eos_token` 组织纯文本消息，假设分词器已配置 `eos_token`。**它不适用于所有模型，也不处理工具或多模态消息。**

```python
# 假设 tokenizer 已加载。raw string 保留 \n，交给 Jinja 表达式解释。
template = r"""
{%- for item in messages %}
    {{- '<|' ~ item['role'] ~ '|>\n' ~ item['content'] ~ eos_token ~ '\n' }}
{%- endfor %}
{%- if add_generation_prompt %}
    {{- '<|assistant|>\n' }}
{%- endif %}
"""

tokenizer.chat_template = template
rendered = tokenizer.apply_chat_template(
    [{"role": "user", "content": "解释一下分词。"}],
    tokenize=False,
    add_generation_prompt=True,
)
print(repr(rendered))  # repr 方便检查空格和换行。
```

若 `eos_token` 为 `</s>`，预期文本为：

```text
<|user|>
解释一下分词。</s>
<|assistant|>
```

#### 示例逐段解释

##### 1. 外层 Python 字符串与内层 Jinja

`template = r"""..."""` 用 Python 的多行字符串保存 Jinja 源码。前缀 `r` 让 Python 保留反斜杠写法，所以模板里的 `\n` 先以反斜杠和字母 `n` 的形式交给 Jinja，再由 Jinja 的字符串表达式解释为换行。

```text
Python 保存模板源码（保留表达式中的 \n）
  → Jinja 解析并执行模板（将字符串字面量中的 \n 解释为换行）
  → 得到最终对话文本
```

因此，`template` 是生成文本的规则；`rendered` 才是套用规则后得到的文本。

##### 2. 循环遍历消息

```jinja
{%- for item in messages %}
    ...
{%- endfor %}
```

`{% ... %}` 表示控制语句，不直接输出文字。`messages` 来自 `apply_chat_template()` 的第一个参数，也就是消息列表。循环中 `item` 每次代表一条消息；本例只循环一次：

```python
item = {"role": "user", "content": "解释一下分词。"}
```

##### 3. 拼接一条消息：看清竖线与斜杠

`{{ ... }}` 表示计算表达式并将结果写入输出；`~` 是 Jinja 的字符串拼接运算符，会把参与拼接的值转成字符串。

完整表达式如下，使用代码块展示，避免 Markdown 表格把 `|` 当成列分隔符：

```jinja
{{- '<|' ~ item['role'] ~ '|>\n' ~ item['content'] ~ eos_token ~ '\n' }}
```

**第一个字符串是 `'<|'`：内容为左尖括号 `<` 和竖线 `|`，两侧的单引号只是字符串定界符，不会输出。这里没有斜杠 `/`。**

各部分先组成角色标记：

```text
源码： '<|'  ~  item['role']  ~  '|>\n'
取值：  <|   +      user      +  |> 和换行
结果： <|user|> 后接换行
```

然后拼接正文、结束标记和换行。假设 `eos_token` 为 `</s>`：

```text
item['content'] → 解释一下分词。
eos_token      → </s>
'\n'           → 一个换行
```

所以本轮循环输出的是：

```text
<|user|>
解释一下分词。</s>
```

这里有两个独立的标记：`<|user|>` 是角色标记，里面使用竖线 `|`；`</s>` 是本例的结束标记，里面使用斜杠 `/`，由后面的 `eos_token` 整体提供。它们的写法取决于模型协议，并不是在按通用 HTML 规则配对标签。

`eos_token` 由 Transformers 根据分词器的特殊 token 配置提供给模板。本例假设它已经配置；实际值不一定都是 `</s>`。

##### 4. 减号控制源码空白

`{%-` 和 `{{-` 中的 `-` 用于清理标记左侧、来自模板源码的空白。因此可以给源码写缩进，而不把缩进空格和无意的空行带进对话。

它与表达式里主动输出的 `'\n'` 不同：前者清理源码排版带来的空白，后者明确要求输出换行。它也不会自动去掉 `item['content']` 内部的缩进或空格。

##### 5. 在结尾添加 assistant 前缀

```jinja
{%- if add_generation_prompt %}
    {{- '<|assistant|>\n' }}
{%- endif %}
```

循环输出完整历史消息后，条件分支决定是否再输出一个 assistant 开头。调用时传入 `add_generation_prompt=True`，本例便会追加这个前缀；传 `False` 则不追加。

这个前缀没有回答正文，也没有末尾结束标记，给模型留下继续生成的位置。参数只有被模板读取并处理时，才会改变输出。

##### 6. 注册模板并执行渲染

```python
tokenizer.chat_template = template
```

这行修改当前分词器对象的模板规则，不修改模型权重，也不会自动保存到磁盘。

接着调用 `apply_chat_template()` 时，消息列表作为 `messages`，生成提示参数作为 `add_generation_prompt`，特殊 token 配置也被提供给模板。`tokenize=False` 表示最终返回字符串，不继续编码为 token ID，更不会调用模型生成回答。

##### 7. 用 repr 检查真实边界

```python
print(repr(rendered))
```

假设 `eos_token="</s>"`，预期显示：

```text
'<|user|>\n解释一下分词。</s>\n<|assistant|>\n'
```

`repr()` 用 `\n` 显示字符串中的实际换行，方便检查末尾是否多了空格或少了换行。与之相比，`print(rendered)` 会直接显示成多行文本。显示结果两侧的引号来自 `repr()`，不是对话内容。

##### 8. 用 Python 理解等价的拼接过程

对本例的纯文本消息、已配置的 `eos_token`，模板逻辑可近似写为：

```python
rendered = ""
for item in messages:
    rendered += (
        "<|" + item["role"] + "|>\n"
        + item["content"] + eos_token + "\n"
    )

if add_generation_prompt:
    rendered += "<|assistant|>\n"
```

模板输出的特殊标记此时仍是字符串；后续分词才会转换成 ID。还应确认这些标记在对应分词器中的编码符合模型预期，不能仅凭 `<|...|>` 的外观认定它已经注册为特殊 token。

### 模板上下文与跨语言兼容

模板可以使用 `messages`、`add_generation_prompt`、特殊 token 名称（如 `bos_token`、`eos_token`），以及调用时传入的其他模板关键字参数。工具定义通常约定使用 `tools`。

Transformers 还提供 `raise_exception(msg)` 检查非法输入，以及 `strftime_now(format_str)` 生成当前时间字符串。调试时需注意动态时间会使渲染结果变化。[变量与函数](https://huggingface.co/docs/transformers/chat_templating_writing#special-variables-and-callables)

如果模板还要在 Rust、JavaScript 等环境使用，应减少 Python 专有写法：

| 避免依赖 | 推荐写法 |
| --- | --- |
| `value.lower()` / `value.strip()` | `value\|lower` / `value\|trim` |
| `mapping.items()` | `mapping\|dictitems`（还需目标实现支持） |
| `True` / `False` / `None` | `true` / `false` / `none` |
| 直接打印字典、列表 | 使用 `tojson` 明确序列化 |

### 保存、加载与多模板

复杂模板可独立编辑，错误行号更容易对应源码：

```python
from pathlib import Path

# 此处假设 chat_template 是单个字符串。
template_path = Path("template.jinja")
template_path.write_text(tokenizer.chat_template, encoding="utf-8")
# 编辑文件后重新加载。
tokenizer.chat_template = template_path.read_text(encoding="utf-8")
tokenizer.save_pretrained("./tokenizer_with_template")
```

当前文档推荐独立 `.jinja` 文件；旧格式用于兼容加载。以下行为可能随 Transformers 版本变化。[存储与加载说明](https://huggingface.co/docs/transformers/chat_templating_writing#storing-and-loading-chat-templates)

| 文件 | 用途 |
| --- | --- |
| `chat_template.jinja` | 单模板或名为 `default` 的模板 |
| `additional_chat_templates/<name>.jinja` | 其他命名模板 |
| `tokenizer_config.json` 内的 `chat_template` | 旧版分词器格式 |
| `chat_template.json` | 旧版多模态 processor 格式 |

加载时先读旧配置，再由根目录的 `.jinja` 覆盖默认模板，并合并其他命名模板。多模板时 `chat_template` 可以是字典；通常无工具时选 `default`，传工具且存在 `tool_use` 时选后者。`save_pretrained()` 默认写入现代 `.jinja` 格式。

### 工具模板：定义、调用、结果

工具协议也要通过模板转换为模型认识的文本。需要分清三个对象：[工具使用文档](https://huggingface.co/docs/transformers/chat_extras)

| 对象 | 传入位置 | 表示什么 |
| --- | --- | --- |
| 工具定义 | `apply_chat_template(..., tools=...)` | 有哪些工具、参数和用途 |
| 工具调用 | assistant 消息的 `tool_calls` | 模型请求调用哪个工具及其参数 |
| 工具结果 | `role="tool"` 的消息 | 外部执行后返回的结果 |

调用方可传 Python 函数或 JSON schema；模板读取到的 `tools` 是 schema 列表。模板最终如何表达这些 schema，仍取决于模型协议。

下面用求和工具展示调用记录与结果；它不是工具定义：

```python
tool_history = [
    {"role": "user", "content": "计算 4 加 9。"},
    {
        "role": "assistant",
        "tool_calls": [{
            "type": "function",
            "function": {"name": "add", "arguments": {"x": 4, "y": 9}},
        }],
    },
    {"role": "tool", "name": "add", "content": "13"},
]
```

`tool_calls` 是列表，即使只有一次调用；这里的 `arguments` 是字典。模板应分别处理调用字段和工具结果，不能假设每条 assistant 消息都有普通文本 `content`。渲染参数时可使用：

```jinja
{{- call['function']['arguments'] | tojson }}
```

**模板只格式化工具信息，不执行函数。** 实际程序需要解析模型的调用请求、执行工具，再追加结果消息供模型继续生成。具体的关联 ID、结束标记等要求应以模型协议为准。

### 多模态模板

多模态模型通常使用 `processor.chat_template`。消息的 `content` 可以是文本、图像等内容项组成的列表，而不只是字符串。[多模态模板文档](https://huggingface.co/docs/transformers/chat_templating_multimodal)

模板按内容类型分支处理：文本项输出文字，图像或视频项输出模型要求的占位标记。后续由 processor 处理媒体数据及相应模型输入，不能只靠普通文本分词器完成。

```text
包含文本和图像的消息
  → 模板渲染文字及媒体占位标记
  → processor 处理文本与媒体
  → 模型所需的 token、像素张量等输入
```

占位符的名称、数量和插入位置依模型而定；应参考对应 processor 的现有模板。

### 实践检查顺序

1. 对照模型已有模板或训练样本，确定角色、边界、BOS/EOS 和工具协议。
2. 用 `tokenize=False` 渲染，再用 `repr()` 检查换行、空格和末尾前缀。
3. 分别检查完整问答、新回复前缀，以及实际支持的工具和多模态分支。
4. 检查 token 编码，避免二次分词重复添加特殊 token；修改后保存并重新加载确认。

渲染成功只说明模板能生成文本；是否符合模型训练格式，还需要与目标格式对照。
