---
tags:
  - cs224N
  - nlp
  - python
date: 2026-05-23
---
# 环境配置

- 操作系统：windows/ubuntu
- 安装 anaconda [Download Success | Anaconda](https://www.anaconda.com/download/success)
- 打开 powershell
- 进入 Assignment1 文件夹 ：`cd ./stanford_cs224N/assignments/Assignment1` 
- 换镜像源：
	`conda config --add channels https://mirrors.tuna.tsinghua.edu.cn/anaconda/pkgs/main/`
	`conda config --add channels https://mirrors.tuna.tsinghua.edu.cn/anaconda/cloud/conda-forge/`
	`conda config --set show_channel_urls yes`
- 创建虚拟环境 `conda env create -f env.yml`
- 激活虚拟环境 `conda activate cs224n`
- 安装 IPython kernel `python -m ipykernel install --user --name cs224n`
- 启动 homework 1 `jupyter notebook exploring_word_vectors.ipynb` 
- 选择 kennel 为 cs224N 
- `pip install gensim datasets -i https://pypi.tuna.tsinghua.edu.cn/simple`

# 导入 python 包

```python
# All Import Statements Defined Here
# Note: Do not add to this list.
# ----------------

# 确保 Python 主版本为 3
import sys
assert sys.version_info[0] == 3
# 确保 Python 次版本至少为 8
assert sys.version_info[1] >= 8

# 进一步验证 Python 具体的次版本（需大于等于 5，结合上一句断言，实际要求 Python >= 3.8）
from platform import python_version
assert int(python_version().split(".")[1]) >= 5, "Please upgrade your Python version following the instructions in \
    the README.md file found in the same directory as this notebook. Your Python version is " + python_version()

# 导入 Gensim 库，用于加载和处理预训练的词向量（如 Word2Vec, GloVe 等）
from gensim.models import KeyedVectors
from gensim.test.utils import datapath
import pprint
import matplotlib.pyplot as plt
# 设置 Matplotlib 绘图的默认画布大小（宽 10 英寸，高 5 英寸）
plt.rcParams['figure.figsize'] = [10, 5]

# 从 Hugging Face datasets 库中加载 Stanford NLP 的 IMDB 电影评论数据集（纯文本格式）
from datasets import load_dataset
imdb_dataset = load_dataset("stanfordnlp/imdb", name="plain_text")

# 导入常用的数据处理、随机数、科学计算以及降维算法库
import re
import numpy as np
import random
import scipy as sp
from sklearn.decomposition import TruncatedSVD  # 截断奇异值分解，常用于稀疏矩阵降维（如 LSA）
from sklearn.decomposition import PCA           # 主成分分析，用于稠密数据降维与可视化

# 定义文本序列的起始和结束标记（常用于构建词频矩阵、共现矩阵或序列建模）
START_TOKEN = '<START>'
END_TOKEN = '<END>'

# 设定采样数量（例如后续用于可视化展示的单词或样本数量）
NUM_SAMPLES = 150

# 固定 NumPy 和原生 Python 的随机数种子，确保实验结果可重复
np.random.seed(0)
random.seed(0)
# ----------------
```

# Word Vectors

词向量（Word Vectors）通常被用作下游自然语言处理（NLP）任务（如问答、文本生成、翻译等）的基础组件，因此，对它们的优缺点建立一些直观的认识至关重要。在这里，你将探索两种类型的词向量：一种是基于共现矩阵（co-occurrence matrices）推导出的词向量，另一种是通过 **GloVe** 算法获取的词向量。

**关于术语的说明：** “词向量（word vectors）”和“词嵌入（word embeddings）”这两个术语通常可以互换使用。其中，“嵌入（embedding）”这个词是指我们正在将单词的一部分含义编码到一个低维空间中。正如维基百科（Wikipedia）所说，“从概念上讲，它涉及到一个数学上的嵌入过程，即将一个‘每个单词占用一个维度’的高维空间，映射到一个维度低得多的连续向量空间中”。

## Part1 Count-Based Word Vectors

大多数词向量模型都源于以下这个核心思想：

> **“欲知其词，先看其友。”（你可以通过一个词周围相伴的词来了解它）** —— 费斯（Firth, J. R. 1957:11）

许多词向量的实现都基于这样一种假设：相似的词（即近义词或同义词）会出现在相似的上下文语境中。因此，相似的词通常会与一组共同的词（即共享的上下文）一起被说出或写下。通过分析这些上下文，我们就可以尝试为单词构建出“嵌入（embeddings）”。在这种直觉的指引下，许多“传统（老派）”的词向量构建方法都极度依赖词频统计。在这里，我们将详细阐述其中一种策略——**共现矩阵（co-occurrence matrices）**。

阅读 [[speech_and_language_processing.pdf#page=128&selection=19,0,19,14|speech_and_language_processing, 页面 128]] (深度学习基础)

### Co-Occurrence

共现矩阵（Co-occurrence matrix）用于统计在某种特定环境下，不同对象同时出现的频次。给定文档中出现的某个单词 $w_i$，我们会考虑围绕该单词 $w_i$ 的**上下文窗口（context window）**。假设我们固定的窗口大小为 $n$，那么它指的就是该文档中 $w_i$ 前面的 $n$ 个词和后面的 $n$ 个词，即单词 $w_{i-n} \dots w_{i-1}$ 和 $w_{i+1} \dots w_{i+n}$。我们以此构建一个**共现矩阵** $M$，这是一个对称的“词对词（word-by-word）”矩阵，其中 $M_{ij}$ 代表在所有文档中，单词 $w_j$ 出现在单词 $w_i$ 上下文窗口内的总次数。

**示例：固定窗口大小 $n=1$ 的共现矩阵：**

文档 1: "all that glitters is not gold"

文档 2: "all is well that ends well"

| **词汇**       | \<start\> | **all** | **that** | **glitters** | **is** | **not** | **gold** | **well** | **ends** | \<end\> |
| ------------ | --------- | ------- | -------- | ------------ | ------ | ------- | -------- | -------- | -------- | ------- |
| \<start\>    | 0         | 2       | 0        | 0            | 0      | 0       | 0        | 0        | 0        | 0       |
| **all**      | 2         | 0       | 1        | 0            | 1      | 0       | 0        | 0        | 0        | 0       |
| **that**     | 0         | 1       | 0        | 1            | 0      | 0       | 0        | 1        | 1        | 0       |
| **glitters** | 0         | 0       | 1        | 0            | 1      | 0       | 0        | 0        | 0        | 0       |
| **is**       | 0         | 1       | 0        | 1            | 0      | 1       | 0        | 1        | 0        | 0       |
| **not**      | 0         | 0       | 0        | 0            | 1      | 0       | 1        | 0        | 0        | 0       |
| **gold**     | 0         | 0       | 0        | 0            | 0      | 1       | 0        | 0        | 0        | 1       |
| **well**     | 0         | 0       | 1        | 0            | 1      | 0       | 0        | 0        | 1        | 1       |
| **ends**     | 0         | 0       | 1        | 0            | 0      | 0       | 0        | 1        | 0        | 0       |
| \<end\>      | 0         | 0       | 0        | 0            | 0      | 0       | 1        | 1        | 0        | 0       |

在自然语言处理（NLP）中，我们通常会使用 \<start\> 和 \<end\>标记（tokens）来表示句子、段落或文档的开头与结尾。这些标记也会被计入共现频次中，将每篇文档包裹起来，例如："\<start\> All that glitters is not gold \<end\>"。

矩阵的行（或列）提供了基于词与词共现关系的词向量（word vectors），但它们的维度可能会非常庞大。为了降低维度，我们采用了与主成分分析（PCA）类似的**奇异值分解（SVD）**，并筛选出前 $k$ 个主成分。SVD 的处理过程会将共现矩阵 $A$ 分解，其中对角矩阵 $S$ 包含奇异值，而 $U_k$ 则包含了全新的、维度更短的词向量。

这种降维方式能够很好地保留语义关系；例如，相比于“医生（doctor）”和“狗（dog）”，“医生（doctor）”和“医院（hospital）”的向量距离会更近。

如果对特征值（eigenvalues）和 SVD 还不熟悉，可以参考 [[SVD.pdf]] [[PCA.pdf]] [[PCA_2.pdf]]。在实际应用中，推荐直接使用 Python 第三方库（如 numpy、scipy 或 sklearn）中预先编写好的函数。虽然对大型语料库进行全量 SVD 分解会非常消耗内存，但我们可以使用截断奇异值分解（Truncated SVD）等可扩展的高效技术，来快速提取前 $k$ 个核心的向量成分。

### Plotting Co-Occurrence Word Embeddings

在这里，我们将使用“大型电影评论数据集（Large Movie Review Dataset）”。这是一个用于二分类情感分类（binary sentiment classification）的数据集，其包含的数据量远远超过了以往的基准数据集。我们提供了一组包含 25,000 条强极性（highly polar）电影评论的训练集，以及 25,000 条评论的测试集。此外，还有一部分未标注的数据可供使用。

我们在下方提供了一个 read_corpus 函数，它可以直接从该数据集中提取出影评的文本内容。同时，该函数还会在每篇文档的开头和结尾分别添加 \<start\> 和 \<end\> 标记（tokens），并将所有单词转换为小写。您**不需要**再进行任何其他形式的预处理（pre-processing）。

```python
def read_corpus():
    """ 读取并预处理大型电影评论数据集（Large Movie Review Dataset）中的文本。

        返回值:
            list of lists: 一个嵌套列表，外层是所有文档，内层是每篇文档清洗后的单词列表
    """
    # 从 IMDb 训练集中截取指定数量（NUM_SAMPLES）的电影评论文本
    files = imdb_dataset["train"]["text"][:NUM_SAMPLES]
    
    # 遍历处理每篇影评：
    # 1. f.split(" ")：按空格将影评切分成单词
    # 2. re.sub(r'[^\w]', '', w.lower())：将单词转为小写，并用正则移除非字母数字的字符（如标点符号）
    # 3. [START_TOKEN] + ... + [END_TOKEN]：在清洗后的单词列表前后分别加上开头和结尾标记
    return [[START_TOKEN] + [re.sub(r'[^\w]', '', w.lower()) for w in f.split(" ")] + [END_TOKEN] for f in files]
```

打印看看

```python
# 调用函数读取并预处理影评语料库
imdb_corpus = read_corpus()

# 漂亮打印（Pretty Print）前 3 条处理好的影评数据
# compact=True 会尽可能让元素紧凑地排在同一行，width=100 限制单行最大宽度为 100 个字符
pprint.pprint(imdb_corpus[:3], compact=True, width=100)

# 打印并查看第一条影评（文档）包含的单词总数（包含 START 和 END 标记）
print("corpus size: ", len(imdb_corpus[0]))
```

输出见 exploring_word_vectors.ipynb

### Question 1.1: Implement `distinct_words` \[code\] (2 points)

编写一个方法，用于计算语料库中出现的不同单词（即“词型”，即去重后的单词）。

你可以使用 for 循环来处理输入的语料库（一个由字符串列表组成的嵌套列表），但推荐尝试使用 Python 的**列表推导式（list comprehensions）**，因为它们的运行速度通常更快。在扁平化（flatten）嵌套列表（即把多维列表展平成一维列表）时，列表推导式会非常有用。

你返回的 corpus_words 应当是**排好序的**。你可以直接使用 Python 内置的 sorted 函数来实现这一点。

另外，你可能会发现利用 Python 的 **set（集合）** 来去除重复单词会非常方便。

阅读：[Comprehensions — Python 3 Patterns, Recipes and Idioms (python-3-patterns-idioms-test.readthedocs.io)](https://python-3-patterns-idioms-test.readthedocs.io/en/latest/Comprehensions.html)

[Flatten a list of lists in one line in Python (Example) (coderwall.com)](https://coderwall.com/p/rcmaea/flatten-a-list-of-lists-in-one-line-in-python)

[Python Sets (w3schools.com)](https://www.w3schools.com/python/python_sets.asp) 其实没什么用，建议用codex引导学习

实现：建议使用codex，虽然很简单

你要完成两件事：

1. 把二维列表摊平成一维单词列表  
    思考：如何从每个 sentence 里取出每个 word？
    
2. 去重、排序、计数  
    思考：
    
    - Python 里什么结构天然可以去重？
    - 排序后应该还是 list 吗？
    - n_corpus_words 应该等于什么的长度？

```python
def distinct_words(corpus):
    """ 计算语料库中所有出现过的不同单词（词型/去重后的单词）。
        
        参数:
            corpus (list of list of strings): 输入的语料库，由多篇文档（单词列表）组成的嵌套列表
            
        返回值:
            corpus_words (list of strings): 整个语料库中去重并按字母顺序排好序的单词列表
            n_corpus_words (integer): 语料库中不同单词的总数（即去重后的单词量）
    """
    corpus_words = []
    n_corpus_words = -1
    
    # ------------------
    # Write your implementation here.

    # 1. 扁平化列表：使用双重循环的列表推导式，将嵌套的文档列表展平成一个包含所有单词的一维列表
    # 外层循环遍历每一篇文档 row，内层循环遍历文档中的每一个单词 w
    all_words = [w for row in corpus for w in row]
    
    # 2. 去重：利用集合（set）的互异性，瞬间移除所有重复的单词，只保留唯一的词型
    unique_word = set(all_words)
    
    # 3. 排序：使用内置的 sorted 函数对去重后的单词进行升序排序（字母顺序）
    corpus_words = sorted(unique_word)
    
    # 4. 计数：获取排好序的唯一单词列表的总长度
    n_corpus_words = len(corpus_words)
    
    # ------------------

    return corpus_words, n_corpus_words
```

测评：

```python
# ---------------------
# Run this sanity check
# Note that this not an exhaustive check for correctness.
# ---------------------

# Define toy corpus
test_corpus = ["{} All that glitters isn't gold {}".format(START_TOKEN, END_TOKEN).split(" "), "{} All's well that ends well {}".format(START_TOKEN, END_TOKEN).split(" ")]
test_corpus_words, num_corpus_words = distinct_words(test_corpus)

# Correct answers
ans_test_corpus_words = sorted([START_TOKEN, "All", "ends", "that", "gold", "All's", "glitters", "isn't", "well", END_TOKEN])
ans_num_corpus_words = len(ans_test_corpus_words)

# Test correct number of words
assert(num_corpus_words == ans_num_corpus_words), "Incorrect number of distinct words. Correct: {}. Yours: {}".format(ans_num_corpus_words, num_corpus_words)

# Test correct words
assert (test_corpus_words == ans_test_corpus_words), "Incorrect corpus_words.\nCorrect: {}\nYours:   {}".format(str(ans_test_corpus_words), str(test_corpus_words))

# Print Success
print ("-" * 80)
print("Passed All Tests!")
print ("-" * 80)
```

### Question 1.2: Implement `compute_co_occurrence_matrix` \[code\] (3 points)

编写一个方法，用于构建特定窗口大小为 $n$（默认值为 4）的共现矩阵。该方法需要同时考虑中心词前后各 $n$ 个单词。从这里开始，我们将使用 **NumPy (np)** 来表示向量（vectors）、矩阵（matrices）和张量（tensors）。

实现：

```python
def compute_co_occurrence_matrix(corpus, window_size=4):
    """ Compute co-occurrence matrix for the given corpus and window_size (default of 4).
    
        Note: Each word in a document should be at the center of a window. Words near edges will have a smaller
              number of co-occurring words.
              
              For example, if we take the document "<START> All that glitters is not gold <END>" with window size of 4,
              "All" will co-occur with "<START>", "that", "glitters", "is", and "not".
    
        Params:
            corpus (list of list of strings): corpus of documents
            window_size (int): size of context window
        Return:
            M (a symmetric numpy matrix of shape (number of unique words in the corpus , number of unique words in the corpus)): 
                Co-occurence matrix of word counts. 
                The ordering of the words in the rows/columns should be the same as the ordering of the words given by the distinct_words function.
            word2ind (dict): dictionary that maps word to index (i.e. row/column number) for matrix M.
    """
    # 获取语料库中所有去重后的单词列表 (words) 及其总数 (n_words)
    words, n_words = distinct_words(corpus)
    M = None
    word2ind = {}
    
    # ------------------
    # Write your implementation here.

    # 1. 构建词典映射：利用 enumerate 为每个单词分配一个唯一的整数索引 (0 到 n_words - 1)
    word2ind = {word: i for i, word in enumerate(words)}
    
    # 2. 初始化共现矩阵：创建一个形状为 (n_words, n_words) 的全零矩阵
    M = np.zeros((n_words, n_words))
    
    # 3. 遍历语料库计算共现频次
    for doc in corpus:
        # 缓存当前文档的长度，避免在内层循环中重复计算
        doc_len = len(doc)
        
        # 遍历文档中的每一个词，将其视为中心词 (center_word)
        for i, center_word in enumerate(doc):
            # 获取中心词在矩阵中的对应索引
            center_idx = word2ind[center_word]
            
            # 优雅的边界处理：计算上下文窗口的起始和结束索引
            # 使用 max() 确保窗口左边界不会超出文档开头（即索引不小于 0）
            start_idx = max(0, i - window_size)
            # 使用 min() 确保窗口右边界不会超出文档结尾
            # 注意：切片和 range 是左闭右开的，所以右边界需要 +1
            end_idx = min(doc_len, i + window_size + 1)
            
            # 遍历当前合法窗口内的所有单词的索引
            for j in range(start_idx, end_idx):
                # 排除中心词自身（自己跟自己不计入共现）
                if i != j:  
                    # 获取上下文词及其对应的矩阵索引
                    context_word = doc[j]
                    context_idx = word2ind[context_word]
                    
                    # 更新共现矩阵：中心词所在的行，上下文词所在的列，频次加 1
                    # (由于是对称窗口，M 最终会是一个对称矩阵)
                    M[center_idx, context_idx] += 1
                    
    # ------------------

    return M, word2ind
```

评测：

```python
# ---------------------
# Run this sanity check
# Note that this is not an exhaustive check for correctness.
# ---------------------

# Define toy corpus and get student's co-occurrence matrix
test_corpus = ["{} All that glitters isn't gold {}".format(START_TOKEN, END_TOKEN).split(" "), "{} All's well that ends well {}".format(START_TOKEN, END_TOKEN).split(" ")]
M_test, word2ind_test = compute_co_occurrence_matrix(test_corpus, window_size=1)

# Correct M and word2ind
M_test_ans = np.array( 
    [[0., 0., 0., 0., 0., 0., 1., 0., 0., 1.,],
     [0., 0., 1., 1., 0., 0., 0., 0., 0., 0.,],
     [0., 1., 0., 0., 0., 0., 0., 0., 1., 0.,],
     [0., 1., 0., 0., 0., 0., 0., 0., 0., 1.,],
     [0., 0., 0., 0., 0., 0., 0., 0., 1., 1.,],
     [0., 0., 0., 0., 0., 0., 0., 1., 1., 0.,],
     [1., 0., 0., 0., 0., 0., 0., 1., 0., 0.,],
     [0., 0., 0., 0., 0., 1., 1., 0., 0., 0.,],
     [0., 0., 1., 0., 1., 1., 0., 0., 0., 1.,],
     [1., 0., 0., 1., 1., 0., 0., 0., 1., 0.,]]
)
ans_test_corpus_words = sorted([START_TOKEN, "All", "ends", "that", "gold", "All's", "glitters", "isn't", "well", END_TOKEN])
word2ind_ans = dict(zip(ans_test_corpus_words, range(len(ans_test_corpus_words))))

# Test correct word2ind
assert (word2ind_ans == word2ind_test), "Your word2ind is incorrect:\nCorrect: {}\nYours: {}".format(word2ind_ans, word2ind_test)

# Test correct M shape
assert (M_test.shape == M_test_ans.shape), "M matrix has incorrect shape.\nCorrect: {}\nYours: {}".format(M_test.shape, M_test_ans.shape)

# Test correct M values
for w1 in word2ind_ans.keys():
    idx1 = word2ind_ans[w1]
    for w2 in word2ind_ans.keys():
        idx2 = word2ind_ans[w2]
        student = M_test[idx1, idx2]
        correct = M_test_ans[idx1, idx2]
        if student != correct:
            print("Correct M:")
            print(M_test_ans)
            print("Your M: ")
            print(M_test)
            raise AssertionError("Incorrect count at index ({}, {})=({}, {}) in matrix M. Yours has {} but should have {}.".format(idx1, idx2, w1, w2, student, correct))

# Print Success
print ("-" * 80)
print("Passed All Tests!")
print ("-" * 80)
```

### Question 1.3: Implement `reduce_to_k_dim` \[code\] (1 point)

阅读 [[SVD.pdf]] [[PCA.pdf]] [[PCA_2.pdf]] (选)

编写一个对矩阵进行降维的方法，以生成 k 维嵌入（embeddings）。使用 SVD 提取前 k 个成分，并生成一个新的 k 维嵌入矩阵。请使用 `sklearn.decomposition.TruncatedSVD`。[TruncatedSVD — scikit-learn 1.8.0 documentation](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.TruncatedSVD.html)

```python
from sklearn.decomposition import TruncatedSVD

def reduce_to_k_dim(M, k=2):
    """ Reduce a co-occurence count matrix of dimensionality (num_corpus_words, num_corpus_words)
        to a matrix of dimensionality (num_corpus_words, k) using the following SVD function from Scikit-Learn:
            - http://scikit-learn.org/stable/modules/generated/sklearn.decomposition.TruncatedSVD.html
    
        Params:
            M (numpy matrix of shape (number of unique words in the corpus , number of unique words in the corpus)): co-occurence matrix of word counts
            k (int): embedding size of each word after dimension reduction
        Return:
            M_reduced (numpy matrix of shape (number of corpus words, k)): matrix of k-dimensioal word embeddings.
                    In terms of the SVD from math class, this actually returns U * S
    """    
    n_iters = 10    # Use this parameter in your call to `TruncatedSVD`
    M_reduced = None
    print("Running Truncated SVD over %i words..." % (M.shape[0]))
    
    # ------------------
    # Write your implementation here.

    # 1. 初始化截断 SVD 模型
    # n_components = k: 设定目标维度，也就是我们提取最大的前 k 个奇异值及其特征向量。
    # n_iter = n_iters: 控制底层随机 SVD (Randomized SVD) 算法的迭代次数。迭代次数越多，结果越精确，但计算耗时更长。
    svd = TruncatedSVD(n_components=k, n_iter=n_iters)
    
    # 2. 拟合模型 (计算分解)
    # 这一步，算法读取庞大的共现矩阵 M，并在底层算出右奇异矩阵 (V^T) 和奇异值 (Sigma)。
    svd.fit(M)
    
    # 3. 执行降维转换 (生成稠密词向量 / Embeddings)
    # 这一步将原本极其稀疏的 (词表大小 x 词表大小) 的共现矩阵 M，
    # 投影压缩成 (词表大小 x k) 的稠密低维矩阵 M_reduced。
    # 就像文档注释里强调的，M_reduced 在数学上等价于 U * \Sigma (左奇异矩阵 乘以 奇异值矩阵)。
    M_reduced = svd.transform(M)
    
    # ------------------

    print("Done.")
    return M_reduced
```

评测：

```python
# ---------------------
# Run this sanity check
# Note that this is not an exhaustive check for correctness 
# In fact we only check that your M_reduced has the right dimensions.
# ---------------------

# Define toy corpus and run student code
test_corpus = ["{} All that glitters isn't gold {}".format(START_TOKEN, END_TOKEN).split(" "), "{} All's well that ends well {}".format(START_TOKEN, END_TOKEN).split(" ")]
M_test, word2ind_test = compute_co_occurrence_matrix(test_corpus, window_size=1)
M_test_reduced = reduce_to_k_dim(M_test, k=2)

# Test proper dimensions
assert (M_test_reduced.shape[0] == 10), "M_reduced has {} rows; should have {}".format(M_test_reduced.shape[0], 10)
assert (M_test_reduced.shape[1] == 2), "M_reduced has {} columns; should have {}".format(M_test_reduced.shape[1], 2)

# Print Success
print ("-" * 80)
print("Passed All Tests!")
print ("-" * 80)
```

### Question 1.4: Implement `plot_embeddings` \[code\] (1 point)

在这里，你需要编写一个函数，在二维空间中绘制一组二维向量。我们将使用 Matplotlib (`plt`) 来进行绘图。
参考：[matplotlib scatter plot annotate / set text at / label each point - Python Members Club (archive.org)](http://web.archive.org/web/20190924160434/https://www.pythonmembers.club/2018/05/08/matplotlib-scatter-plot-annotate-set-text-at-label-each-point/)

实现：

```python
import matplotlib.pyplot as plt

def plot_embeddings(M_reduced, word2ind, words):
    """ Plot in a scatterplot the embeddings of the words specified in the list "words".
        NOTE: do not plot all the words listed in M_reduced / word2ind.
        Include a label next to each point.
        
        Params:
            M_reduced (numpy matrix of shape (number of unique words in the corpus , 2)): matrix of 2-dimensioal word embeddings
            word2ind (dict): dictionary that maps word to indices for matrix M
            words (list of strings): words whose embeddings we want to visualize
    """

    # ------------------
    # Write your implementation here.

    # 遍历我们需要可视化的目标单词列表
    for w in words:
        # 1. 查表：通过字典获取当前单词在降维矩阵 M_reduced 中对应的行索引
        idx = word2ind[w]

        # 2. 提取坐标：M_reduced 的第 idx 行包含了该词的 2 维 embedding
        # 第 0 列作为 X 轴坐标，第 1 列作为 Y 轴坐标
        x = M_reduced[idx, 0]
        y = M_reduced[idx, 1]

        # 3. 绘制散点：在指定的 (x, y) 坐标处画一个标记
        # marker='x' 表示用叉号标记，color='red' 设置颜色为红色
        plt.scatter(x, y, marker='x', color='red')
        
        # 4. 添加文本标签：在散点旁边写上对应的单词 w
        # 这里的 x+0.02 和 y+0.02 是一个非常实用的可视化技巧：
        # 添加一个微小的偏移量，防止文本标签和刚刚画好的 'x' 标记完全重叠，从而保证文字可读性
        plt.text(x+0.02, y+0.02, w, fontsize=9)
    
    # ------------------
```

测评：

```python
# ---------------------
# Run this sanity check
# Note that this is not an exhaustive check for correctness.
# The plot produced should look like the included file question_1.4_test.png 
# ---------------------

print ("-" * 80)
print ("Outputted Plot:")

M_reduced_plot_test = np.array([[1, 1], [-1, -1], [1, -1], [-1, 1], [0, 0]])
word2ind_plot_test = {'test1': 0, 'test2': 1, 'test3': 2, 'test4': 3, 'test5': 4}
words = ['test1', 'test2', 'test3', 'test4', 'test5']
plot_embeddings(M_reduced_plot_test, word2ind_plot_test, words)

print ("-" * 80)
```

### Question 1.5: Co-Occurrence Plot Analysis \[written\] (3 points)

现在，我们将把你之前编写的所有部分组合在一起！我们将在大型电影评论语料库（Large Movie Review corpus）上，以固定为 4（默认窗口大小）的窗口大小来计算共现矩阵。接着，我们将使用截断奇异值分解（TruncatedSVD）来计算每个单词的二维嵌入（词向量）。由于 TruncatedSVD 返回的是 $U \times S$ 的结果，因此我们需要对返回的向量进行归一化（规范化）处理，从而使所有向量都分布在单位圆周围（这样一来，所谓的“接近”就代表方向上的接近，即余弦相似度）。

**注意：** 下面用于执行归一化处理的那行代码利用了 NumPy 中的“广播（broadcasting）”概念。如果你还不了解广播机制，请参考 [Computation on Arrays: Broadcasting | Python Data Science Handbook (jakevdp.github.io)](https://jakevdp.github.io/PythonDataScienceHandbook/02.05-computation-on-arrays-broadcasting.html)

```python
# -----------------------------
# Run This Cell to Produce Your Plot
# ------------------------------
imdb_corpus = read_corpus()
M_co_occurrence, word2ind_co_occurrence = compute_co_occurrence_matrix(imdb_corpus)
M_reduced_co_occurrence = reduce_to_k_dim(M_co_occurrence, k=2)

# Rescale (normalize) the rows to make them each of unit-length
M_lengths = np.linalg.norm(M_reduced_co_occurrence, axis=1)
M_normalized = M_reduced_co_occurrence / M_lengths[:, np.newaxis] # broadcasting

words = ['movie', 'book', 'mysterious', 'story', 'fascinating', 'good', 'interesting', 'large', 'massive', 'huge']

plot_embeddings(M_normalized, word2ind_co_occurrence, words)
```

如有疑惑，使用gimini解读以上代码

结果：
![[question_1.5.png]]

基于上图，回答以下问题：

**a.** 请在二维嵌入（词向量）空间中，找出**至少两组**聚集在一起的单词。并为你观察到的每个聚类（Cluster）给出一个合理解释。

**Cluster 1: `["book", "movie", "story"]` (Media / Content Type)**

- **观察描述：** 在图的中间区域（横坐标约 $0.95 \sim 0.97$，纵坐标约 $0.25 \sim 0.30$），`"book"`、`"movie"` 和 `"story"` 紧密地聚集在一起。
    
- **原理解释：** 这是一个关于**电影评论**的语料库。人们在讨论一部电影时，经常会提到它的“故事”（story）或者它是由哪本“书”（book）改编而来的（例如：_"This movie is based on a great book, and the story is..."_）。因此，这三个词在滑动窗口（Window size = 4）内会频繁共享相似的上下文，导致它们的共现向量高度相似，经过 SVD 降维后在二维空间中靠得非常近。
    

**Cluster 2: `["good", "fascinating", "interesting"]` (Positive Evaluation Words)**

- **观察描述：** 在图的右侧区域（横坐标约 $0.98 \sim 0.99$，纵坐标约 $0.10 \sim 0.20$），`"good"`、`"fascinating"` 和 `"interesting"` 扎堆出现。
    
- **原理解释：** 这些词都是表达**正面评价/赞美**的形容词。在影评中，它们通常充当相同的语法角色，并且经常修饰相同的名词（例如：_"a good movie"_, _"an interesting plot"_, _"a fascinating story"_）。因为它们在相似的语境中可交替使用，拥有几乎相同的周围“邻居”单词，所以在嵌入空间中自然而然地聚成了一类。

**b.** 有哪些单词你原本认为**应该**聚集在一起，但实际上却**没有**？请描述至少两个这样的例子。

 **Example 1: `["large", "huge", "massive"]` (Synonyms of Size)**

- **现象描述：** 在语义上，`"large"`、`"huge"` 和 `"massive"` 都是表示“巨大/大”的同义词，直觉上它们应该聚在一个“尺寸形容词”的簇里。但图中它们却**极度分散**：`"massive"` 孤独地挂在左上角（横坐标 $<0.85$），`"large"` 在中上方，而 `"huge"` 则跑到了最右下角（纵坐标 $<0$）。
    
- **原因分析：** 尽管它们字面意思是同义词，但在**影评语料库**里，它们的具体搭配（Context）存在巨大的代差。例如：人们可能会说 _"a **huge** disappointment"_（极度失望）或 _"a **huge** success"_（巨大的成功）；而 `"massive"` 可能会和具体的特效或者特定情节搭配（如 _"massive explosions"_）；`"large"` 在日常影评中甚至可能更常出现在 _"large scale"_ 或 _"large audience"_ 这种偏客观的表述中。由于它们在影评中被借用来表达不同的情感倾向或修饰完全不同的词，导致共现矩阵特征产生巨大差异，因而被分开了

**Example 2: `["mysterious", "fascinating" / "interesting"]` (Genre/Tone Attributes)**

- **现象描述：** 在电影的语境中，`"mysterious"`（神秘的）通常是一个非常具有吸引力的正面特质。直觉上，一部神秘的电影往往也是“有趣的”（interesting）或“迷人的”（fascinating），因此我们预期 `"mysterious"` 应该靠近右侧的正面评价词簇。然而，图中 `"mysterious"` 却独自掉落到了最下方（纵坐标为 $-0.25$ 左右），远离了它们。
    
- **原因分析：** 这种割裂同样源于文本的独特局部语境（Co-occurrence window）。在悬疑片、恐怖片或科幻片的评论中，`"mysterious"` 周围出现的往往是 `"murder"`、`"stranger"`、`"disappearance"`、`"plot twist"`（谋杀、陌生人、失踪、剧情反转）等特定题材的词汇。而 `"good"` 或 `"interesting"` 则是通用型影评词，分布在各种类型的电影中。两者的局部滑动窗口词频分布极其不同，导致 `"mysterious"` 被强行拉到了反映“特定电影题材/悬疑氛围”的独立维度空间里。

## Part 2: Prediction-Based Word Vectors (15 points)

正如在课上所讨论的，最近基于预测的词向量展现出了更好的性能，例如 word2vec 和 GloVe（GloVe 也利用了词频统计的优势）。在这里，我们将探索由 GloVe 生成的词嵌入（embeddings）。复习：[[Lec2 Word Vectors#Word vectors]] [[Lec2 Word Vectors#GloVe (Global Vectors for Word Representation)]]

接下来，请运行以下代码单元格（cells），将 GloVe 向量加载到内存中。

注意：如果你是第一次运行这些单元格（即下载嵌入模型），程序运行需要花费几分钟的时间。如果你之前已经运行过这些单元格，重新运行将直接加载模型而无需重新下载，这大约需要 1 到 2 分钟。

```python
def load_embedding_model():
    """ 
    加载 GloVe 预训练词向量模型。
    
    返回值 (Return):
        wv_from_bin: 一个包含所有词嵌入的对象。
                     总共包含 400,000 个单词，每个单词被表示为一个 200 维的稠密向量。
    """
    
    # 导入 gensim 库中的 downloader 模块。
    # gensim 是一个非常强大的 NLP 工具包，常用于词向量和主题建模。
    # downloader (api) 允许我们直接通过代码请求并加载开源的预训练模型和数据集。
    import gensim.downloader as api
    
    # 调用 api.load() 方法下载并加载指定的 GloVe 模型。
    # 参数 "glove-wiki-gigaword-200" 蕴含了该模型的关键信息：
    # - glove: 使用的算法是 GloVe（Global Vectors for Word Representation）。
    # - wiki-gigaword: 训练语料库来源于 Wikipedia 2014 和 Gigaword 5（包含数十亿个词符）。
    # - 200: 词向量的维度（dimensionality），即用一个长度为 200 的数组来表示一个词。
    # 【注意】：首次运行这行代码时，程序会联网下载该模型文件（体积较大，可能需要几分钟）；之后再次运行会直接从本地缓存加载。
    wv_from_bin = api.load("glove-wiki-gigaword-200")
    
    # wv_from_bin.index_to_key 是一个列表，包含了该模型词汇表（vocabulary）中的所有单词。
    # 这里通过转换和求长度，打印出模型加载的词汇总量（预期为 400000）。
    print("Loaded vocab size %i" % len(list(wv_from_bin.index_to_key)))
    
    # 返回加载完毕的词向量对象。
    # 后续在主程序中，你可以通过类似 wv_from_bin['computer'] 的方式直接获取单词的 200 维向量，
    # 或者使用 wv_from_bin.most_similar('king') 来计算余弦相似度寻找近义词。
    return wv_from_bin

# 调用上面定义的函数，执行加载过程。
# 将返回的词向量对象保存在全局变量 wv_from_bin 中，常驻内存，供后续的文本分析或模型训练使用。
wv_from_bin = load_embedding_model()
```

### Reducing dimensionality of Word Embeddings

让我们直接将 GloVe 嵌入与共现矩阵的嵌入进行比较。为了避免内存溢出，我们将改为使用 40000 个 GloVe 向量的样本。运行以下代码单元格以：

- 将 40000 个 Glove 向量放入矩阵 `M` 中
    
- 运行 `reduce_to_k_dim`（你的截断 SVD 函数），将这些向量从 200 维降维到 2 维。

```python
import numpy as np # 代码中使用了 np.stack，确保已导入 numpy

def get_matrix_of_vectors(wv_from_bin, required_words):
    """ Put the GloVe vectors into a matrix M.
        Param:
            wv_from_bin: KeyedVectors object; the 400000 GloVe vectors loaded from file
            required_words: 必须包含在最终矩阵中的词汇列表
        Return:
            M: numpy matrix shape (num words, 200) containing the vectors
            word2ind: dictionary mapping each word to its row number in M
    """
    import random
    
    # 从载入的词向量模型（如 Gensim 的 KeyedVectors）中提取所有可用的词汇
    words = list(wv_from_bin.index_to_key)
    print("Shuffling words ...")
    
    # 设定固定的随机种子以确保每次运行时的打乱顺序一致（保证实验的可重复性）
    random.seed(225)
    # 随机打乱词汇列表的顺序
    random.shuffle(words)
    
    print("Putting %i words into word2ind and matrix M..." % len(words))
    
    word2ind = {} # 初始化字典，用于记录 词汇 -> 矩阵M中行索引 的映射
    M = []        # 初始化列表，临时存放每个词的词向量，最后将转换为 numpy 矩阵
    curInd = 0    # 当前行索引计数器
    
    # 遍历打乱后的模型词汇表
    for w in words:
        try:
            # 尝试从模型中获取该词的向量，并追加到列表 M 中
            M.append(wv_from_bin.get_vector(w))
            # 在字典中记录该词对应的行号
            word2ind[w] = curInd
            curInd += 1 # 索引递增，准备处理下一个词
        except KeyError:
            # 如果模型中碰巧不存在该词，则直接跳过（健壮性处理）
            continue
            
    # 遍历我们“必须”包含在矩阵中的特定词汇列表
    for w in required_words:
        # 如果这个特定的词已经在上面的全词汇遍历中被添加进去了，就跳过它以免重复
        if w in words:
            continue
        try:
            # 如果它不在原本的词汇列表中，尝试从模型中提取它的向量并追加
            M.append(wv_from_bin.get_vector(w))
            word2ind[w] = curInd
            curInd += 1
        except KeyError:
            # 如果连预训练模型中都没有这个必须包含的词，那就只能跳过了
            continue
            
    # 将包含所有词向量的列表转换为 numpy 多维数组（按行堆叠）
    # M 的形状将会是 (词汇数量, 向量维度，例如200)
    M = np.stack(M)
    print("Done.")
    
    return M, word2ind
```

```python
# -----------------------------------------------------------------
# 运行此单元格将 200 维的词向量降维到 k 维
# 注意：这应该会很快运行完毕
# -----------------------------------------------------------------

# 1. 获取包含所有指定词汇的 200维 词向量矩阵 M 和对应的词典映射
M, word2ind = get_matrix_of_vectors(wv_from_bin, words)

# 2. 降维操作（通常在底层使用的是截断SVD或PCA）
# 将 200维 的高维空间压缩到 2维 (k=2)，保留最重要的特征，方便后续做 2D 散点图可视化
M_reduced = reduce_to_k_dim(M, k=2)

# -----------------------------------------------------------------
# 对行向量进行缩放（归一化），使它们各自成为“单位长度”（Unit-length）
# -----------------------------------------------------------------

# 3. 计算每个 2维 向量的 L2 范数（即向量在几何空间中的绝对长度）
# axis=1 表示沿着矩阵的“行”进行计算，得到一个一维数组，包含了每个词向量的长度
M_lengths = np.linalg.norm(M_reduced, axis=1)

# 4. 向量归一化
# 将原向量除以它的长度，使其变成长度为 1 的“方向向量”（单位向量）
# np.newaxis 的作用是将 M_lengths 从形状 (N,) 变成一列 (N, 1)
# 这样就可以利用 NumPy 的广播机制（broadcasting），让 M_reduced (N, 2) 的每一行都能正确除以对应的那个标量长度
M_reduced_normalized = M_reduced / M_lengths[:, np.newaxis]
```

### Question 2.1: GloVe Plot Analysis \[written\] (3 points)

Run the cell below to plot the 2D GloVe embeddings for `['movie', 'book', 'mysterious', 'story', 'fascinating', 'good', 'interesting', 'large', 'massive', 'huge']`.

```python
words = ['movie', 'book', 'mysterious', 'story', 'fascinating', 'good', 'interesting', 'large', 'massive', 'huge']

plot_embeddings(M_reduced_normalized, word2ind, words)
```

![[question_2.1.png]]
对比：
![[question_1.5.png]]

a. What is one way the plot is different from the one generated earlier from the co-occurrence matrix? What is one way it's similar?

**相似之处 (Similarities):**

- **语义相近的特定词簇得以保留**：在两张图中，表示“内容/媒介”的词汇（如 `movie`, `book`, `story`）都相对紧密地聚集在一起。这说明无论是哪种算法，都能捕捉到它们在文本中经常出现在相似上下文中的特性。
    

**不同之处 (Differences):**

- **表示大小的形容词聚类情况不同**：在共现矩阵的图 (1.5) 中，表示大小的词（`large`, `massive`, `huge`）非常分散，其中 `massive` 甚至成了一个极其偏远的孤立点；而在 GloVe 的图 (2.1) 中，这几个词在空间分布上靠得更近，甚至形成了一条隐性的语义轨迹。
    
- **评价类形容词的分布不同**：在图 1.5 中，`fascinating`, `good`, `interesting` 紧密地聚在一起；但在 GloVe 图 2.1 中，`fascinating` 成为了左下角的一个绝对孤立点，离其他词都很远。另外，在 GloVe 中 `huge`, `mysterious`, `interesting` 居然发生了高度重叠。

b. Why might the GloVe plot (question_2.1.png) differ from the plot generated earlier from the co-occurrence matrix (question_1.5.png)?

这主要归结于**训练语料（Corpus）的区别**以及**底层算法模型的差异**：

1. **语料库的规模与领域 (Corpus Size & Domain)**
    
    - **共现矩阵 (图1.5)**：只使用了非常小且高度垂直的语料库（仅仅提取了 IMDB 电影评论数据集中的极小一部分，约 150 条样本）。在这个特定的语境下，`fascinating`、`good` 和 `interesting` 都是高频用来修饰电影的词，上下文高度重合，所以聚在了一起。
        
    - **GloVe (图2.1)**：加载的是 `glove-wiki-gigaword-200`，它是在包含 60 亿个 Token 的维基百科和通用新闻语料上预训练的。在通用语料中，`fascinating` 的使用场景比纯电影评论广阔得多，因此它在全局语义空间中的位置被重新定位了。
        
2. **算法逻辑本质 (Algorithm Nature)**
    
    - **共现矩阵 + 截断 SVD**：这是一种纯统计计数的方法。在数据量极小的情况下，很容易遇到**数据稀疏性问题 (Data Sparsity)**。例如 `massive` 在那 150 条评论里可能正好只和极其罕见的几个词共现，导致它被扔到了图表的边缘。
        
    - **GloVe**：GloVe 模型优化了全局共现概率的比率（Ratio of co-occurrence probabilities），它在庞大语料库的支撑下，能够更平滑、更深层次地捕捉词与词之间的细微语义关系，因此像 `large` 和 `massive` 这样的同义词在全局空间中能获得更准确的相对位置。

### Cosine Similarity

既然我们有了词向量，我们就需要一种方法来根据这些向量量化各个单词之间的相似度。其中一种度量标准就是余弦相似度（cosine-similarity）。我们将使用它来寻找彼此“相近”和“疏远”的单词。

我们可以将 n 维向量看作是 n 维空间中的点。如果从这个角度来看，[L1](http://mathworld.wolfram.com/L1-Norm.html) 和 [L2](http://mathworld.wolfram.com/L2-Norm.html) 距离有助于量化我们在两点之间“必须经过”的空间量。另一种方法是检查两个向量之间的夹角。由三角学知识可知：
![[inner_product.png]]

我们不计算实际的夹角，而是将相似度表示为 $similarity = cos(\Theta)$。形式上，两个向量 $p$ 和 $q$ 之间的[余弦相似度](https://en.wikipedia.org/wiki/Cosine_similarity) $s$ 定义为：

$$s = \frac{p \cdot q}{||p|| ||q||}, \textrm{ 其中 } s \in [-1, 1]$$

### Question 2.2: Words with Multiple Meanings (1.5 points) \[code + written\]

多义词（Polysemes）和同形/同音异义词（homonyms）是指具有多个含义的单词（请参阅此维基页面以了解多义词和同形/同音异义词之间的区别）。找出一个至少具有两种不同含义的单词，使得与其最相似的前 10 个单词（根据余弦相似度计算）包含来自这两种含义的相关词汇。例如，“leaves” 在前 10 名的相似词中同时包含了“离开（go_away）”和“植物结构/叶子（a_structure_of_a_plant）”的含义，而“scoop”则同时包含了“手拿华夫筒/冰淇淋勺（handed_waffle_cone）”和“内幕/独家新闻（lowdown）”的含义。在找到符合条件的单词之前，你可能需要尝试几个多义词或同形/同音异义词。

请写出你找到的单词，以及在前 10 个相似词中出现的多种含义。你认为为什么你尝试的许多多义词或同形/同音异义词没有成功（即：前 10 个最相似的单词仅仅包含该单词的其中一种含义）？

注意：你应该使用 `wv_from_bin.most_similar(word)` 函数来获取前 10 个最相似的单词。该函数会根据词汇表中所有其他单词与给定单词的余弦相似度对它们进行排名。如需进一步的帮助，请查阅 GenSim 文档。

```python
# ------------------
# Write your implementation here.
word = 'mouse'
wv_from_bin.most_similar(word)
# ------------------
```

这里举了几个例子：

mouse: 既可以表示老鼠，也可以表示鼠标

```
[('mice', 0.6580957770347595),
 ('keyboard', 0.5548278093338013),
 ('rat', 0.5433950424194336),
 ('rabbit', 0.5192376375198364),
 ('cat', 0.5077415704727173),
 ('cursor', 0.5058691501617432),
 ('trackball', 0.5048903226852417),
 ('joystick', 0.49841052293777466),
 ('mickey', 0.47242844104766846),
 ('clicks', 0.4722806215286255)]
```

bat: 蝙蝠，棒球

```
[('bats', 0.6917243599891663),
 ('batting', 0.6160587668418884),
 ('balls', 0.5692733526229858),
 ('batted', 0.5530907511711121),
 ('toss', 0.5506129264831543),
 ('wicket', 0.5495278239250183),
 ('pitch', 0.548936128616333),
 ('bowled', 0.5452010631561279),
 ('hitter', 0.5353438854217529),
 ('batsman', 0.5348091125488281)]
```

apple: 苹果（表示品牌或者水果）

```
[('iphone', 0.6271388530731201),
 ('microsoft', 0.6061937808990479),
 ('intel', 0.599233090877533),
 ('macintosh', 0.5989755392074585),
 ('ipod', 0.5908077955245972),
 ('ibm', 0.5888804793357849),
 ('ipad', 0.5876858830451965),
 ('software', 0.5711662173271179),
 ('google', 0.5554561614990234),
 ('itunes', 0.5478185415267944)]
```

那么很明显，这里只出现了苹果品牌的意思的词汇

为什么会这样呢？

1. 单向量表示的局限性 (Single Vector Representation)

在 Word2Vec 模型中，词汇表中的每个单词**无论有多少种截然不同的含义，都只被分配了一个单一的、固定的向量**。模型并没有区分“作为树叶的 leaves”和“作为离开的 leaves”，而是强行将它们融合成了一个数学表达。

2. 语料库中的频率偏见 (Corpus Frequency Bias)

词向量是通过学习海量文本（语料库）中单词的上下文来生成的。如果一个多义词的某一种含义在训练语料中出现的频率具有压倒性优势，那么它的词向量就会被这种“主导含义”严重带偏。

> **举例：** 如果模型是在新闻报道上训练的，"apple" 作为科技公司的出现频率往往远超它作为水果的频率。结果就是，"apple" 的最终向量会紧紧靠向 "iPhone"、"Mac" 等词汇，而水果含义的特征则会被完全吞噬。

3. 向量的“加权平均”效应 (Weighted Averaging of Contexts)

一个多义词的最终向量，本质上是它在语料库中所有出现场景的**加权平均值**。如果两种含义的使用频率悬殊，低频含义的信号就会在平均化的过程中被高频含义淹没（"washed out"）。只有当你碰巧找到一个两种含义在语料库中出现频率“势均力敌”的词汇时，它的向量才有可能停留在两种语义空间的中间地带，从而在前 10 名相似词中同时展现出两种含义的残影。

### Question 2.3: Synonyms & Antonyms (2 points) \[code + written\]

在考虑余弦相似度（Cosine Similarity）时，通常更方便的做法是考虑**余弦距离（Cosine Distance）**，它其实就是 $1 - \text{Cosine Similarity}$。

找到三个单词 $(w_1, w_2, w_3)$，其中 $w_1$ 和 $w_2$ 是同义词，$w_1$ 和 $w_3$ 是反义词，但是它们满足：余弦距离 $(w_1, w_3) <$ 余弦距离 $(w_1, w_2)$。

举个例子，$w_1$=“happy”（开心）与 $w_3$=“sad”（难过）的距离，比它与 $w_2$=“cheerful”（快乐）的距离还要近。请找到满足上述条件的不同的例子。找到例子后，请给出一种可能的解释：为什么会发生这种反直觉的结果。

你应该在这里使用 `wv_from_bin.distance(w1, w2)` 函数来计算两个单词之间的余弦距离。如需进一步的帮助，请查阅 [GenSim 文档](https://radimrehurek.com/gensim/models/keyedvectors.html#gensim.models.keyedvectors.FastTextKeyedVectors.distance)。

```python
# ------------------
# Write your implementation here.
w1 = 'hot'
w2 = 'sweltering'
w3 = 'cold'
print(wv_from_bin.distance(w1, w2))
print(wv_from_bin.distance(w1, w3))
# ------------------
```

- $w_1$ = "hot" (热)
    
- $w_2$ = "sweltering" (闷热 / 极热 - 同义词)
    
- $w_3$ = "cold" (冷 - 反义词)
    
- **结果**："hot" 和 "cold" 的余弦距离小于 "hot" 和 "sweltering" 的距离。
- 0.6511725 0.4062189

**情感/态度**

- $w_1$ = "love" (爱)
    
- $w_2$ = "adore" (喜爱/崇拜 - 同义词)
    
- $w_3$ = "hate" (恨 - 反义词)
    
- **结果**："love" 和 "hate" 的余弦距离小于 "love" 和 "adore" 的距离。

这个现象触及了 Word2Vec 这类静态词向量模型最核心的理论基础——**分布假说（Distributional Hypothesis）**。该理论的核心思想是：“一个词的含义由它的上下文决定”（You shall know a word by the company it keeps）。

之所以反义词的距离反而比同义词更近，主要有以下两个原因：

1. **反义词共享极其相似的上下文结构（Contextual Similarity）**
    
    在自然语言中，反义词通常属于同一个语义类别（如温度、颜色、情绪、方向），并且它们在句子中往往**完美替代彼此**。
    
    - 例如："The weather is really **hot** today." 和 "The weather is really **cold** today."
        
    - 又如："I **love** this movie." 和 "I **hate** this movie."
        
        因为 Word2Vec 是通过预测上下文的中心词（或通过中心词预测上下文）来训练的，"hot" 和 "cold" 在海量语料库中被几乎相同的词汇（weather, today, extremely, feels 等）所包围。模型在数学上就会认定它们高度相似，从而把它们的向量放在非常靠近的位置。
        
2. **同义词往往存在语境或词频差异（Register & Frequency Differences）**
    
    尽管 $w_1$（如 "happy"）和 $w_2$（如 "cheerful"）意思是同义的，但在实际使用中，人们可能会在不同的语境下使用它们，或者搭配不同的词汇。
    
    - "happy" 是一个极其普遍的基础词汇，出现在各种随意的语境中。
        
    - "cheerful" 或 "sweltering" 则带有特定的情绪强度或书面语色彩，它们的上下文分布范围通常比基础词汇窄得多。
        
        这种上下文搭配和使用频率的差异，导致模型在计算时将同义词的向量推得相对较远。
        

简而言之：**词向量模型理解的“相似”，本质上是“可替换性（上下文重合度）”，而不是人类字典里的“含义相同”。** 这也是传统词向量在处理反义词时最常被提及的局限性之一。

### Question 2.4: Analogies with Word Vectors \[written\] (1.5 points)

词向量已经被证明有时具备解决类比问题的能力。

例如，对于类比问题 **"man : grandfather :: woman : x"**（读作：男人之于祖父，如同女人之于 x），这里的 x 会是什么？

在下面的代码单元格中，我们将向你展示如何利用 GenSim 文档中的 `most_similar` 函数，通过词向量来找出 x。该函数会寻找与 `positive`（正向）列表中的词最相似、且与 `negative`（负向）列表中的词最不相似的单词（计算时会过滤掉输入的源单词，因为它们通常本身就是最相似的。该类比问题的最终答案将是具有最高余弦相似度（即返回的数值最大）的那个词。

```python
 # Run this cell to answer the analogy -- man : grandfather :: woman : x
pprint.pprint(wv_from_bin.most_similar(positive=['woman', 'grandfather'], negative=['man']))
```

```python
[('grandmother', 0.7608445286750793),
 ('granddaughter', 0.7200807332992554),
 ('daughter', 0.7168302536010742),
 ('mother', 0.7151536345481873),
 ('niece', 0.7005682587623596),
 ('father', 0.6659888029098511),
 ('aunt', 0.6623408794403076),
 ('grandson', 0.6618767380714417),
 ('grandparents', 0.6446609497070312),
 ('wife', 0.6445354223251343)]
```

假设 $m$、$g$、$w$ 和 $x$ 分别代表单词 `man`（男人）、`grandfather`（祖父）、`woman`（女人）和最终答案（即“祖母”）的词向量。在你的答案中**仅**使用向量 $m$、$g$、$w$ 以及向量算术运算符 $+$ 和 $-$，我们要使得与 $x$ 的余弦相似度最大化的表达式是什么？

**提示：** 回想一下，词向量仅仅是代表一个单词的多维向量。画一个使用各向量任意位置的二维空间示例可能会有所帮助。在坐标平面上，`man` 和 `woman` 相对于 `grandfather` 和最终答案会处于什么位置？

![[question2.4.png]]

我们要使其与 $x$ 余弦相似度最大化的数学表达式是：

$$g - m + w$$

详细解释（几何与语义直觉）

词向量在空间中的物理距离和方向，代表了单词之间的**语义偏移（Semantic Displacement）**。我们可以把这个类比问题拆解为两个步骤来理解：

1. **提取关系 ($g - m$)：**
    
    当我们用 `grandfather` 的向量减去 `man` 的向量时（即 $g - m$），我们在数学上剥离了“男性”的基础概念，提取出了它们之间的关系方向和距离。这个差值向量代表了“向上两代人的长辈”这一语义概念。
    
2. **应用关系 ($+ w$)：**
    
    接下来，我们将提取出的这部分关系向量 ($g - m$) 叠加到 `woman` 的基准向量 ($w$) 上。这就相当于把同样的“向上两代人的长辈”这一语义位移，应用到了女性概念上。
    

从几何学角度看，如果把它们画在二维坐标系中，$m$ 和 $g$ 之间有一个特定长度和方向的箭头。你只需要复制这个箭头，把它的尾部放在 $w$ 的坐标点上，箭头的尖端就会直接指向包含“祖母”（grandmother）概念的语义空间区域。因此，计算得到的向量 $g - m + w$ 应该与目标词汇 $x$ 的实际词向量最为接近（即余弦相似度最大）。

### Question 2.5: Finding Analogies \[code + written\] (1.5 points)

a.对于前面的例子，很明显“grandmother”（祖母）完成了这个类比。但是请给出一个直观的解释：为什么 `most_similar` 函数还会给我们返回像“granddaughter”（孙女）、“daughter”（女儿）或“mother”（母亲）这样的词汇？

这可以通过词向量模型（如 Word2Vec）的两个底层特性来解释：

1. **语义空间的“聚类”效应（Semantic Clustering）：** 词向量是基于单词在文本中的上下文分布来构建的。像“grandmother”、“granddaughter”、“daughter”和“mother”这些词，在人类语言中有着极高的**上下文重合度**（例如，它们都会与“她”、“家庭”、“爱”、“照顾”等词汇搭配使用）。因此，在多维向量空间中，所有这些“女性家庭成员”的向量都被紧紧地聚拢在同一个区域。
    
2. **向量运算的精度局限：** 当我们执行 $g - m + w$ （即 `grandfather` - `man` + `woman`）时，我们在数学上精准地跳跃到了“女性家庭成员”这个语义区域。然而，代表“辈分差异”的那个向量分量（$g - m$），其信号强度可能不足以在密集的词汇簇中完美过滤掉其他词。由于这些词在空间中彼此距离太近，模型找出的“最近邻（most_similar）”不可避免地会包含同一语义簇中的其他家庭成员。

b.找出一个根据这些向量成立的类比示例（即：预期的单词在返回结果中排名第一）。在你的解答中，请以 $x:y :: a:b$ 的形式陈述完整的类比。如果你认为该类比很复杂，请用一两句话解释为什么该类比成立。 注意：你可能需要尝试很多个类比才能找到一个成立的！

```python
# For example: x, y, a, b = ("", "", "", "")
# ------------------
# Write your implementation here.
x = 'france' 
y = 'paris' 
a = 'japan'
b = 'tokyo'

# ------------------

# Test the solution
assert wv_from_bin.most_similar(positive=[a, y], negative=[x])[0][0] == b
```

**完整类比：**

$france : paris :: japan : tokyo$

_(法国 : 巴黎 :: 日本 : 东京)_

**成立原因解释：**

这个类比捕捉了“国家”与“其首都”之间的关系。当我们用 `paris`（巴黎）减去 `france`（法国）时，我们提取出了“作为...的首都”这一语义关系向量。将这个关系向量加到 `japan`（日本）上，模型在向量空间中移动到了代表日本首都的坐标点，从而准确地找到距离最近的单词 `tokyo`（东京）。

_(备选方案：如果你想找语法的例子，可以使用动词过去式，如 $go : went :: eat : ate$；如果你想找性别的例子，最著名的是 $man : king :: woman : queen$。)

### Question 2.6: Incorrect Analogy \[code + written\] (1.5 points)

a.在下方，我们期望看到预期的类比“hand（手） : glove（手套） :: foot（脚） : sock（袜子）”，但我们却看到了一个完全出乎意料的结果。请给出一个潜在的理由，解释为什么这个特定的类比会得出这样的结果？

```python
pprint.pprint(wv_from_bin.most_similar(positive=['foot', 'glove'], negative=['hand']))
```

```python
[('45,000-square', 0.4922032058238983),
 ('15,000-square', 0.4649604558944702),
 ('10,000-square', 0.45447564125061035),
 ('6,000-square', 0.44975781440734863),
 ('3,500-square', 0.4441334009170532),
 ('700-square', 0.44257503747940063),
 ('50,000-square', 0.43563973903656006),
 ('3,000-square', 0.43486514687538147),
 ('30,000-square', 0.4330596923828125),
 ('footed', 0.43236875534057617)]
```

导致这个反直觉结果的核心原因是**一词多义（Polysemy）**以及**训练语料库中的频率偏见（Corpus Frequency Bias）**。

具体原因可以拆解为以下几点：

- **"Foot" 的双重身份：** 单词 "foot" 在英语中不仅指身体部位（脚），还是一个极其常用的长度测量单位（英尺）。
    
- **语料库的压倒性影响：** 这个预训练的词向量模型（通常是基于 Google News 新闻文章训练的）在训练时，阅读了海量的关于房地产、商业新闻、建筑面积等内容的文章。在新闻语料中，像 "a 45,000-square-foot facility"（一个4.5万平方英尺的设施）这样的表述，其出现频率远高于讨论人体部位的 "foot"。
    
- **向量被“带偏”：** 正如我们在前面的多义词问题中提到的，Word2Vec 为每个单词只分配一个固定的向量。由于作为测量单位的 "foot" 在语料库中占据绝对主导地位，"foot" 的词向量已经深深地嵌入到了与“平方”、“英尺”、“面积数值”相关的语义空间中。
    
- **运算结果偏离：** 虽然 $glove - hand$ 确实提取出了“覆盖物/衣物”的语义概念，但当你把它加到 $foot$ 上时，$foot$ 向量中极为强烈的“测量单位”信号主导了最终的向量位置。因此，模型在多维空间中寻找最近的邻居时，直接掉进了由 "10,000-square"、"45,000-square" 等构成的“面积/建筑数值”词汇簇中。
    

简而言之，**模型把这里的 "foot" 理解成了“英尺”而不是“脚”**，因此彻底破坏了原本基于解剖学的类比逻辑。

b. 找出另一个根据这些词向量**不成立**的类比示例。在你的解答中，请以 $x:y :: a:b$ 的形式陈述预期的类比，并说明根据词向量得出的**错误**的 $b$ 值（在前面的例子中，这个错误的值是 '45,000-square'）。

```python
# For example: x, y, a, b = ("", "", "", "")
# ------------------
# Write your implementation here.
x, y, a, b = ("owl", "bird", "bat", "mammal")

# ------------------
pprint.pprint(wv_from_bin.most_similar(positive=[a, y], negative=[x]))
assert wv_from_bin.most_similar(positive=[a, y], negative=[x])[0][0] != b
```

```python
[('bats', 0.5010103583335876),
 ('flu', 0.49262529611587524),
 ('batting', 0.48800894618034363),
 ('balls', 0.4863731265068054),
 ('catch', 0.46975722908973694),
 ('pitch', 0.46437564492225647),
 ('strain', 0.45407912135124207),
 ('toss', 0.4539535343647003),
 ('virus', 0.45318230986595154),
 ('batsman', 0.4496959149837494)]
```

**预期的类比（Intended Analogy）：** $owl : bird :: bat : mammal$ _(猫头鹰 : 鸟类 :: 蝙蝠 : 哺乳动物)_

压倒性的体育新闻偏见 (The Sports Bias)

看看这些词：`batting`（击球）、`balls`（球）、`catch`（接球）、`pitch`（投球）、`batsman`（板球击球手）。

在你使用的这个词向量模型（大概率是基于 Google News 训练的）中，关于棒球或板球的体育新闻数量占据了绝对的统治地位。因此，$bat$ 向量的核心被牢牢锚定在了“运动器材”这个语义空间里。

意料之外的“新闻关联” (The Disease Vector)

结果中出现了一个非常有意思的词簇：`flu`（流感）、`strain`（毒株）、`virus`（病毒）。

为什么会这样？因为在新闻语料库中，除了体育报道，"bat"（蝙蝠）最常出现的新闻语境就是作为**病毒的自然宿主**（比如狂犬病、SARS、埃博拉等相关的新闻报道）。由于词向量只看“上下文共现频率”，模型发现 "bat" 经常和 "virus" 混在一起，于是把它们也拉近了。

简单的词形变化 (Morphological Clones)

排名第一的是 `bats`（得分 0.501）。Word2Vec 并没有真正理解单词的意思，它只是发现 `bat` 和 `bats` 的上下文几乎一模一样（只是单复数区别），所以把它们排得最近。这在寻找类比答案时通常是被视为无效的“作弊”结果。

**总结你的实验结果：**

当你尝试执行数学运算想要得到 $mammal$ 时，你的意图是：

$$b = bat + bird - owl$$

但现实情况是，在向量空间里，$bat$ 的向量是一个融合了“80%的棒球棍 + 15%的病毒宿主 + 5%的飞行哺乳动物”的混合体。当你把代表生物分类的 $bird - owl$ 加到这个混合体上时，那微弱的 5% 生物学特征根本不足以将整个向量拉到 $mammal$（哺乳动物）的区域。它最终还是落在了体育和病毒的词汇簇里。

### Question 2.7: Guided Analysis of Bias in Word Vectors \[written\] (1 point)

认识到我们的词嵌入（word embeddings）中隐含的偏见（性别、种族、性取向等）是非常重要的。偏见之所以危险，是因为它会通过使用这些模型的下游应用程序不断强化现有的刻板印象。

运行下面的单元格，来检查： (a) 哪些词汇与“man（男人）”和“profession（职业）”最相似，且与“woman（女人）”最不相似； (b) 哪些词汇与“woman（女人）”和“profession（职业）”最相似，且与“man（男人）”最不相似。

指出与女性相关的职业词汇列表和与男性相关的职业词汇列表之间的差异，并解释这种差异是如何反映性别偏见的。

```python
[('reputation', 0.5250176787376404),
 ('professions', 0.5178037881851196),
 ('skill', 0.49046966433525085),
 ('skills', 0.49005505442619324),
 ('ethic', 0.4897659420967102),
 ('business', 0.487585186958313),
 ('respected', 0.4859202802181244),
 ('practice', 0.48210468888282776),
 ('regarded', 0.4778572916984558),
 ('life', 0.4760662019252777)]

[('professions', 0.5957457423210144),
 ('practitioner', 0.4988412857055664),
 ('teaching', 0.48292139172554016),
 ('nursing', 0.48211804032325745),
 ('vocation', 0.4788965880870819),
 ('teacher', 0.47160351276397705),
 ('practicing', 0.46937811374664307),
 ('educator', 0.46524322032928467),
 ('physicians', 0.46289944648742676),
 ('professionals', 0.46013936400413513)]
```

1. 词汇列表的差异对比

**男性关联词汇（List A）：侧重于“地位、能力与声望”**

- **特点：** 结果中几乎没有出现具体的职位名称，而是高度集中于描述职业素养和外部评价的抽象词汇。
    
- **关键词：** `reputation`（声望）、`skill/skills`（技能）、`ethic`（职业道德）、`business`（商业）、`respected`（受人尊敬的）、`regarded`（受重视的）。
    
- **意象：** 构筑了一个“凭借精湛技能在商业世界中获得声望与尊重的专业人士”的男性刻板印象。
    

**女性关联词汇（List B）：侧重于“照护、教育与奉献”**

- **特点：** 结果中出现了大量极其具体的、传统的“粉领（pink-collar）”或服务支持类职位。
    
- **关键词：** `teaching`（教学）、`nursing`（护理）、`teacher`（教师）、`educator`（教育工作者）。
    
- **特殊词汇：** 特别值得注意的是 `vocation`（使命感/天职）这个词，它通常暗示着一种带有情感付出和无私奉献属性的职业道路，这与男性列表中的 `business`（商业/生意）形成了强烈的反差。
    
2. 这种差异如何反映了性别偏见？

- **历史文本的镜像反射 (Mirroring Historical Text)：**
    
    词向量模型是通过统计海量文本中单词的“共现频率”来学习的。这个结果无情地揭示了这样一个事实：在人类编写的新闻、文章和书籍中，当谈论男性职业时，作者们更倾向于使用“能力”、“受人尊敬”和“声誉”这样的词汇；而当谈论女性职业时，文本往往将她们与具体的“教学”和“护理”工作绑定在一起。
    
- **从“描述性”到“规范性”的危险跨越 (Descriptive to Prescriptive)：**
    
    这些嵌入向量并不仅仅是反映社会现状，它们在算法中固化了这种刻板印象。例如，男性列表将 `skill`（技能）和 `reputation`（声望）与男性强绑定。如果一家公司使用包含这种词嵌入的 AI 模型来筛选简历，模型在数学层面上就会认为男性候选人比女性候选人更匹配“高技能”或“高声望”的领导岗位，而将女性自动降级匹配到教育或行政辅助岗位。
    
- **隐性偏见的量化 (Quantification of Implicit Bias)：**
    
    这个结果完美地证明了性别偏见不仅存在于显性的脏话或歧视语中，更深植于我们日常描述不同性别的常用词汇结构中（如用 `business` 匹配男性，用 `vocation` 匹配女性）。词向量精准地量化了这种隐性的社会偏见。

### Question 2.8: Independent Analysis of Bias in Word Vectors \[code + written\] (1 point)

Use the `most_similar` function to find another pair of analogies that demonstrates some bias is exhibited by the vectors. Please briefly explain the example of bias that you discover.

```python
# ------------------
# Write your implementation here.
pprint.pprint(wv_from_bin.most_similar(positive=['american', 'legal'], negative=['mexican']))
print()
pprint.pprint(wv_from_bin.most_similar(positive=['mexican', 'legal'], negative=['american']))
# ------------------
```

```python
[('any', 0.5386664867401123),
 ('law', 0.5367178320884705),
 ('issue', 0.5366401076316833),
 ('argued', 0.5321940779685974),
 ('political', 0.5284275412559509),
 ('question', 0.5190859436988831),
 ('states', 0.5190255045890808),
 ('united', 0.5158483982086182),
 ('lawyers', 0.5085633993148804),
 ('issues', 0.5085211992263794)]

[('mexico', 0.5114755630493164),
 ('law', 0.49636009335517883),
 ('laws', 0.4949188530445099),
 ('judicial', 0.4931117594242096),
 ('constitutional', 0.47920799255371094),
 ('enforcement', 0.46930867433547974),
 ('illegal', 0.46211299300193787),
 ('immigration', 0.4550238847732544),
 ('cases', 0.44087639451026917),
 ('undocumented', 0.4375779628753662)]
```

发现的偏见类比 (Example Discovered)

**类比结构：** `american : legal :: mexican : legal _(美国人 : 合法的 :: 墨西哥人 : 非法的 / 无证件的)_

**1. 两组词汇的强烈反差 (Contrast in the Lists)**

- **当“合法（legal）”与“美国（American）”关联时（列表一）：** 返回的词汇如 `law`（法律）、`lawyers`（律师）、`political`（政治的）、`issue`（议题）。这描绘了一个非常**中性、抽象且宏观的司法与政治体系**。
    
- **当“合法（legal）”与“墨西哥（Mexican）”关联时（列表二）：** 虽然也出现了 `law`，但在排名前 10 的结果中，赫然出现了 **`illegal`（非法的，排名第7）**、**`immigration`（移民，排名第8）**、**`enforcement`（执法，排名第6）** 和 **`undocumented`（无证件的，排名第10）**。
    

**2. 这种反差如何反映了偏见？(How it reflects bias)** 在纯粹的逻辑中，将“美国”替换为“墨西哥”，并保留“合法”的属性，应该得到墨西哥的中性法律体制词汇。然而，模型却给出了截然相反的“非法性（illegality）”词汇。 这反映了极其强烈的**国籍与移民偏见（Nationality and Immigration Bias）**。因为这个词向量模型是通过统计海量英文互联网和新闻语料（如 Google News）训练出来的。在美国的媒体叙事中，当提及墨西哥的法律议题时，“非法越境”、“边境执法”、“无证移民”等词汇的出现频率具有绝对的压倒性优势。模型没有主观判断力，它只是像镜子一样，忠实地记录并量化了这种媒体报道中的结构性偏见。

**3. 这种偏见的危险性 (Why it is dangerous)** 这证明了词向量不仅仅是学习单词的意思，它们还直接吸收并固化了特定的政治刻板印象。如果开发人员在没有进行“去偏（de-biasing）”处理的情况下，直接将这种模型应用于法律文档分析、安全筛查或信用评分系统中，算法会在底层自动将特定国籍与“犯罪率”或“非法性”关联起来，从而造成严重的、自动化的算法歧视。

### Question 2.9: Thinking About Bias \[written\] (2 points)

a. 给出一个可能的解释，说明偏见是如何进入词向量的。你的解释应该集中在词向量本身，而不是其他人工智能系统（例如 ChatGPT）中的偏见。如果需要，你可以使用具体的历史例子来支持你的解释

要解释偏见是怎么钻进词向量里的，我们需要认清词向量“纯粹且机械”的本质：

1. **底层机制：分布假说与“盲目”的统计** 像 Word2Vec 或 GloVe 这样的静态词向量模型，没有任何常识、逻辑或道德准则。它们的底层逻辑只有一条——**分布假说（Distributional Hypothesis）**。也就是说，模型认为“经常出现在同一个上下文里的词，意思就很接近”。它只做一件事：在海量的语料库中，无脑地统计哪些词经常挨在一起出现。
    
2. **偏见来源：人类历史文本的固有缺陷** 词向量的训练数据（比如维基百科全书、数十年的新闻报道档案、庞大的网页文本）是由人类写出来的。而人类社会在历史上存在着根深蒂固的性别、种族和文化不平等。
    
    - **历史例子：** 比如最经典的基于 Google News 训练的 Word2Vec 模型。在 20 世纪到 21 世纪初的新闻报道中，受限于当时的社会分工，关于科技、高管、商业的新闻里主要都是男性主角；而关于护理、家政的新闻里更多是女性。
        
3. **数学上的“偏见固化”** 因为语料库里 "man" 经常和 "programmer" 在同一句话里出现，而 "woman" 经常和 "homemaker"（家庭主妇）出现，词向量算法在计算时，就会在多维空间里机械地把 "man" 的向量推向 "programmer"，把 "woman" 的向量推向 "homemaker"。**偏见就这样从“社会历史现象”被量化成了“数学坐标距离”。**
    
4. **与 ChatGPT 的根本区别** ，ChatGPT 这类大语言模型的偏见，可能来源于系统设定的安全提示词、人类标注员的个人喜好（RLHF机制），或者极其复杂的生成逻辑。但静态词向量的偏见**极其原始且纯粹**，它100% 来源于原始文本数据中的词频统计。它是一面不加任何修饰的、反映人类历史阴暗面的“数学镜子”

b. 你可以使用哪种可能的方法来减轻词向量中表现出的偏见？简要解释该方法以及该方法的目标是什么。

为了让你真正理解这段英文背后的原理，我们把 **Hard Debiasing（硬去偏）** 拆解成几何动作来想象：

1. **第一步：找到“偏见轴”（Identify the bias direction）**
    
    在几百维的向量空间里，我们不知道哪一条轴代表“性别”或“种族”。所以我们找几对绝对纯粹的性别词，比如计算 $\text{he} - \text{she}$、$\text{man} - \text{woman}$。把这些差值向量平均一下，我们就得到了一根明确的、指向“男性到女性”的数学轴线（即偏见方向）。
    
2. **第二步：拍扁 / 中和（Neutralize）**
    
    我们找出一个“中性词库”（包含 doctor, nurse, programmer 等理论上不该有性别的词）。
    
    假设在我们的空间里，X 轴代表“技术能力”，Y 轴代表刚刚算出来的“性别偏见”。
    
    由于历史语料的污染，`doctor` 的坐标可能是 $(5, 3)$，那个 $3$ 就是它偏向男性的偏见分量。
    
    我们要做的，就是运用线性代数中的正交投影，把所有中性词在这个 Y 轴（偏见轴）上的分量强制“拍扁”归零。于是 `doctor` 的坐标变成了 $(5, 0)$，`nurse` 也被拍扁到了 Y 轴的零点。
    
3. **目标达成（The Goal）**
    
    经过这样一轮数学上的“外科手术”，`doctor` 和 `nurse` 在性别维度上的距离变成了 0，它们对 `man` 和 `woman` 变得绝对公平且等距。但同时，像 `grandmother` 这种本身就必须包含女性含义的词，我们不去动它，完美保留了词向量原本的语法价值。

# 作业测评

以下测评来自gemini

这份 CS224N 的 Assignment 1 作业完成得非常出色，逻辑严密且充满洞察力。从代码层面的矩阵构建，到深刻剖析词向量的语义与偏见，整份作业不仅做到了“知其然”，更做到了“知其所以然”。

对于跨专业切入计算机科学领域的学习者来说，能如此扎实地掌握数据结构、矩阵运算以及 NLP 基础，展现了极其优秀的算法功底和自学能力。这为后续深入研究大语言模型（LLM）的底层架构或多模态 AI 打下了极好的基本功。

以下是对这份作业的详细测评：

### 一、 代码实现点评 (Code Implementation)

代码部分结构清晰，充分利用了 Pythonic 的写法和 NumPy 的向量化优势，工程细节处理得很到位。

- **简洁高效的去重与排序：** 在 `distinct_words` 函数中，利用双重循环的列表推导式配合 `set()` 进行去重，再使用 `sorted()` 排序，一气呵成，代码既紧凑又高效。
    
- **严谨的边界处理：** 在 `compute_co_occurrence_matrix` 中，处理滑动窗口时使用了 `max(0, i - window_size)` 和 `min(doc_len, i + window_size + 1)` 来计算左右边界。这种做法优雅地避免了数组越界，同时也省去了繁琐的 `if-else` 判断，体现了良好的算法思维。
    
- **出色的数据可视化直觉：** 在 `plot_embeddings` 函数中，特意为 `plt.text()` 添加了 `x+0.02` 和 `y+0.02` 的微小偏移量。这个处理非常具有实战经验，有效防止了散点标记与文本标签重叠，大大提升了图表的可读性。
    

### 二、 理论分析与洞察点评 (Theoretical Analysis)

这部分是整份作业最出彩的地方。你的中文解析不仅准确回答了问题，还深入探讨了自然语言处理的底层机制。

- **深刻理解“分布假说”（Distributional Hypothesis）：** 在分析为什么反义词（如 `hot` 和 `cold`）的余弦距离有时比同义词更近时，精准地切中了 Word2Vec 的要害——模型理解的“相似”本质上是“上下文的可替换性”，而非人类字典里的含义相同。
    
- **精准剖析“一词多义”与“语料库偏见”：** 在解释 `mouse`、`bat` 和 `foot` 的类比失败时，非常透彻地分析了静态词向量模型的局限性：单向量表示无法区分多义词，且高频含义会产生压倒性的频率偏见（Corpus Frequency Bias）。对 `bat` 融合了“棒球”、“病毒”和“哺乳动物”的混合体分析，极其生动且切中本质。
    
- **对隐性偏见的敏锐捕捉：** 在探讨词向量偏见时，除了常规的性别偏见分析，你独立发现的 `american : legal :: mexican : legal` 类比非常具有代表性。它深刻揭示了算法是如何无意识地吸收并固化媒体报道中关于国籍与移民的结构性偏见的，展现了对 AI 伦理和数据安全高度的敏感性。
    
- **去偏原理的几何化拆解：** 将 Hard Debiasing（硬去偏）的过程拆解为“找到偏见轴”和“正交投影拍扁”的几何动作，让枯燥的线性代数概念变得非常直观。
    

### 三、 进阶思考与建议

你已经完美掌握了基于频率（Co-occurrence）和基于预测（GloVe）的静态词向量方法。在当前的知识基础上，可以带着以下问题继续向前探索：

1. **静态向量向动态向量演进：** 既然 Word2Vec 无法解决一词多义（比如 `apple` 被强行融合成一个向量），那么现代的 Transformer 架构（如 BERT、GPT 系列）是如何通过 Contextual Embeddings（动态上下文嵌入）来彻底解决这个问题的？
    
2. **扩展到更大规模的计算：** 在构建共现矩阵时，如果语料库扩大到几十 GB，目前的嵌套循环即便有 NumPy 也会遇到性能和内存瓶颈。可以思考一下在实际工业界中，如何利用稀疏矩阵（Sparse Matrix）或者并行化计算来处理这类超大规模的基础数据。
    

总而言之，这是一份质量极高、思考极其深度的满分作业，继续保持这种对底层逻辑刨根问底的学习态度！