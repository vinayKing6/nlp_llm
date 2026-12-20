# JSON Schema 入门

来源：[JSON Schema — Creating your first schema](https://json-schema.org/learn/getting-started-step-by-step)；整理日期：2026-10-18。本文采用教程中的 Draft 2020-12，示例数据为自行编写；对象规则、内部引用与 Python 校验是配套补充。

## 1. JSON、Schema 与 Validator

| 概念 | 含义 |
| --- | --- |
| JSON instance（实例） | 待校验的数据，例如一个商品对象 |
| JSON Schema | 描述数据类型、结构与约束的规则 |
| Validator（校验器） | 接收实例和 schema，判断数据是否符合规则的程序 |

```text
JSON 数据 + JSON Schema → 校验器 → 通过 / 不通过及原因
```

JSON 语法正确，并不代表业务结构正确。例如 `{"price": "便宜"}` 是合法 JSON，但可能违反价格必须为数字的要求。

最宽松的 schema 是 `{}`，它允许任意 JSON 值；`{"type": "object"}` 则只允许对象。注意，空 schema `{}` 并不表示“只能传空对象”。

## 2. 基础关键字

| 关键字 | 用途 |
| --- | --- |
| `$schema` | 声明采用的规范版本，如 Draft 2020-12 |
| `$id` | 为 schema 标识 URI，并作为相对引用的解析基准 |
| `title` / `description` | 注释性说明，不直接增加校验约束 |
| `type` | 指定数据类型 |
| `properties` | 定义对象中各字段的子 schema |
| `required` | 指定当前对象必须出现的字段名 |

常用类型为 `object`、`array`、`string`、`number`、`integer`、`boolean`、`null`。例如 `"12.5"` 是字符串，不是数字。

`$schema` 指定规则版本，`$id` 标识当前规则文档，两者用途不同。声明 `$id` 本身不会把文件上传到该地址。参见[Schema 组织与引用](https://json-schema.org/understanding-json-schema/structuring)。

## 3. 对象：字段规则、必填与额外字段

以下三个关键字分别回答不同问题：[对象规则参考](https://json-schema.org/understanding-json-schema/reference/object)

| 关键字 | 回答的问题 |
| --- | --- |
| `properties` | 字段出现时，其值应满足什么规则？ |
| `required` | 哪些字段必须出现？ |
| `additionalProperties` | 如何处理未被当前对象规则声明的字段？ |

```json
{
  "type": "object",
  "properties": {
    "name": {"type": "string"},
    "price": {"type": "number", "exclusiveMinimum": 0}
  },
  "required": ["name", "price"],
  "additionalProperties": false
}
```

对这份 schema：

| 实例 | 结果与原因 |
| --- | --- |
| `{"name": "键盘", "price": 99}` | 通过 |
| `{"name": "键盘"}` | 缺少必填字段 `price` |
| `{"name": "键盘", "price": "99"}` | 价格类型错误 |
| `{"name": "键盘", "price": 0}` | 不满足严格大于 0 |
| `{"name": "键盘", "price": 99, "color": "黑色"}` | 存在不允许的额外字段 |

**`properties` 中列出的字段默认不是必填，额外字段默认也不被禁止。** 本例主动加入了 `additionalProperties: false`；这是对入门教程的补充。

字段缺失也不等于字段值为 `null`。例如 `name` 即使出现，值为 `null` 仍不满足 `type: "string"`；若允许空值，可使用 `"type": ["string", "null"]`。`required` 只要求字段存在，不要求字符串非空。

## 4. 数值、数组与嵌套对象

`"minimum": 0` 表示大于或等于 0；`"exclusiveMinimum": 0` 表示严格大于 0。下面的标签数组规则则要求：出现时至少有一个元素，每个元素都是字符串，且不重复。[数组规则参考](https://json-schema.org/understanding-json-schema/reference/array)

```json
{
  "type": "array",
  "items": {"type": "string"},
  "minItems": 1,
  "uniqueItems": true
}
```

| 数组值 | 是否通过 |
| --- | --- |
| `["办公", "外设"]` | 是 |
| `[]` | 否，数量不足 |
| `["办公", "办公"]` | 否，重复 |
| `["办公", 123]` | 否，元素类型错误 |

只写 `items` 不会要求数组非空，也不会自动去重。数组字段是否必须出现，仍由外层对象的 `required` 决定。

嵌套对象使用自己的 `properties` 和 `required`。例如，商品可以不提供 `dimensions`；但提供时必须同时有 `length`、`width`、`height`。**子对象中的 `required` 不会使父对象字段自动变为必填。**

## 5. 完整商品示例

以下示例在教程思路上增加了禁止额外字段、尺寸必须为正数，以及用于复用坐标规则的 `$defs`。`dimensions` 和 `warehouseLocation` 都是可选字段。

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://example.com/catalog/product.schema.json",
  "title": "商品",
  "description": "用于校验商品目录中的单条记录",
  "type": "object",
  "properties": {
    "productId": {"type": "integer"},
    "productName": {"type": "string"},
    "price": {"type": "number", "exclusiveMinimum": 0},
    "tags": {
      "type": "array",
      "items": {"type": "string"},
      "minItems": 1,
      "uniqueItems": true
    },
    "dimensions": {
      "type": "object",
      "properties": {
        "length": {"type": "number", "exclusiveMinimum": 0},
        "width": {"type": "number", "exclusiveMinimum": 0},
        "height": {"type": "number", "exclusiveMinimum": 0}
      },
      "required": ["length", "width", "height"],
      "additionalProperties": false
    },
    "warehouseLocation": {"$ref": "#/$defs/location"}
  },
  "required": ["productId", "productName", "price"],
  "additionalProperties": false,
  "$defs": {
    "location": {
      "type": "object",
      "properties": {
        "latitude": {"type": "number", "minimum": -90, "maximum": 90},
        "longitude": {"type": "number", "minimum": -180, "maximum": 180}
      },
      "required": ["latitude", "longitude"],
      "additionalProperties": false
    }
  }
}
```

可通过校验的实例：

```json
{
  "productId": 101,
  "productName": "机械键盘",
  "price": 299,
  "tags": ["办公", "外设"],
  "dimensions": {"length": 36, "width": 12, "height": 3},
  "warehouseLocation": {"latitude": 31.2, "longitude": 121.5}
}
```

删除这个实例中的 `tags`、`dimensions` 或 `warehouseLocation` 仍可通过；将 `dimensions` 改成 `{}` 则会违反其内部的必填规则。

## 6. `$ref`：复用规则

`$ref` 引用的是另一份 schema 或子 schema，不是普通业务数据。[引用与 `$defs` 参考](https://json-schema.org/understanding-json-schema/structuring)

```json
{"$ref": "#/$defs/location"}
```

这里 `#` 指当前 schema 资源，`/$defs/location` 是 JSON Pointer 路径，定位到 `$defs` 下的 `location`。`$defs` 只是存放可复用规则；引用后，规则才应用到对应实例位置。

教程展示的外部引用可以写成：

```json
{"$ref": "https://example.com/geographical-location.schema.json"}
```

这要求校验器能够解析目标 schema，例如通过预先注册的资源或明确配置的加载方式；URI 不意味着每次校验都会自动访问网络。上面的完整示例使用内部引用，便于单文件演示。

## 7. Python 校验示例（补充）

先安装 `jsonschema`：

```bash
python -m pip install jsonschema
```

把第 5 节的完整 schema 保存为 `product.schema.json`，实例保存为 `product.json`，然后运行以下代码。接口参考 [python-jsonschema 官方文档](https://python-jsonschema.readthedocs.io/en/stable/validate/)。

```python
import json
from pathlib import Path
from jsonschema import Draft202012Validator

schema = json.loads(Path("product.schema.json").read_text(encoding="utf-8"))
data = json.loads(Path("product.json").read_text(encoding="utf-8"))

Draft202012Validator.check_schema(schema)  # 先检查规则本身是否合法。
validator = Draft202012Validator(schema)
errors = list(validator.iter_errors(data))

if not errors:
    print("校验通过")
else:
    for error in errors:
        # JSON Pointer：~ 和 / 在路径段中需要转义。
        parts = [str(p).replace("~", "~0").replace("/", "~1")
                 for p in error.absolute_path]
        pointer = "/" + "/".join(parts) if parts else ""
        print(f"{pointer or '(根节点)'}: {error.message}")
```

这包含三个不同检查层次：`json.loads()` 检查 JSON 语法，`check_schema()` 检查 schema 规则，`iter_errors()` 检查实例是否满足规则。使用的校验器应支持 schema 声明的规范版本。

## 8. 与工具调用的联系

结合 [[hugging-face]] 笔记，工具定义中的 `parameters` 往往就是描述参数对象的 JSON Schema。外层工具的名称、说明和消息格式由工具协议定义，不能把整个工具协议都等同于 JSON Schema。

例如，schema 可限制工具参数必须有数值类型的 `x`、`y`，但不会执行求和函数。校验和实际执行是两个步骤。

常见检查顺序：确定版本与根类型 → 定义字段 → 指定必填 → 添加数值、数组或嵌套约束 → 明确额外字段策略 → 用合法和非法实例验证。
