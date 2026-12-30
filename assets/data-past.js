(function () {
  const DATA = window.JAVA_REVIEW_DATA;

  DATA.pastBlueprint = [
    { section: '一、选择题', count: '20 题 × 1 分', points: 20, style: '覆盖五大单元基础概念、语法判断与常见 API 辨析（第 1～9 题侧重 L01–L02，第 10～20 题覆盖全书）' },
    { section: '二、填空题', count: '10 空 × 1 分', points: 10, style: '精准记忆题：关键字、运算符、整除、String.substring、基本类型（10 分必拿满分）' },
    { section: '三、简答题', count: '3 题 × 5 分', points: 15, style: '四段踩分法（定义 + 规则/区别 + 举例 + 作用/原因），方法重写与字符/字节输出流为真题必考' },
    { section: '四、程序阅读题', count: '3 题 × 5 分', points: 15, style: '固定三板斧：① 循环筛选与边界改写；② 父类引用指向子类多态；③ 除零异常捕获与继续执行' },
    { section: '五、程序设计题', count: '15 分 + 25 分', points: 40, style: '① 15 分数组条件统计（sumPositive / countAtMost）；② 25 分 OOP 多态压轴综合（interface + abstract + 子类 + Vector）' }
  ];

  DATA.heatmap = [
    { ch: 'L01', unit: '第一单元', topic: 'JDK/JRE/JVM、编译运行、Java 特点', heat: 2, examTypes: '选择（预估 1～3 题）、简答备选', tip: '15 分钟背熟概念与 javac/java，稳拿全分' },
    { ch: 'L02', unit: '第二单元', topic: '主类、类型、运算符、自增、流程、数组', heat: 3, examTypes: '选择（多题）+ 填空（7 空！）+ 阅读 1 + 设计 1（15 分）', tip: '超高分值密度！占卷面近 30 分，零容错' },
    { ch: 'L03', unit: '第三单元', topic: '类、对象创建、构造方法、封装不变量', heat: 3, examTypes: '选择（19）+ 简答备选 + 设计题封装基础', tip: '吃透 new、构造无返回类型、private 拦截非法值' },
    { ch: 'L04', unit: '第三单元', topic: 'static/final/abstract、访问控制', heat: 3, examTypes: '选择（13、20）+ 填空（6）', tip: '背熟访问控制表与 abstract 非法修饰符组合' },
    { ch: 'L05', unit: '第三单元', topic: '继承、this 与 super', heat: 2, examTypes: '填空（5）+ 简答（2）+ 设计题 super(...)', tip: '掌握 this.x = x 与 super(...)/super.m()' },
    { ch: 'L06', unit: '第三单元', topic: '重载/重写、多态两步法、接口、抽象类、包', heat: 3, examTypes: '选择（14）+ 填空（4）+ 简答（2）+ 阅读（2）+ 设计（25 分）', tip: '全卷第一大头！多态两步法+重写+接口滚瓜烂熟' },
    { ch: 'L07', unit: '第四单元', topic: 'Object、包装类、Vector、String', heat: 3, examTypes: '选择（12、16）+ 填空（7）+ 设计题 Vector<父类>', tip: '必背 String 4 方法与 Vector add/get/remove/size' },
    { ch: 'L08', unit: '第四单元', topic: '递归、冒泡/选择/插入排序、二分查找', heat: 1, examTypes: '低频选择/阅读备选', tip: '掌握二分查找条件与三大排序特征，避免盲区' },
    { ch: 'L09', unit: '第五单元', topic: '异常处理、try-catch-finally、多线程', heat: 3, examTypes: '选择（15）+ 阅读（3）+ Thread.start()', tip: '必会 throw/throws、除零跟踪、start() vs run()' },
    { ch: 'L10', unit: '第五单元', topic: '字节流/字符流、readLine()、try-with-resources', heat: 3, examTypes: '选择（17）+ 简答（3）', tip: '必背 4 大文件流区分、readLine() 空行/null、关闭原因' },
    { ch: 'L11', unit: '第五单元', topic: 'TCP ServerSocket/Socket、UDP、URL', heat: 2, examTypes: '选择/填空高频点（review-a §22）', tip: '背熟 accept() 返回 Socket 与 DatagramSocket' },
    { ch: 'L12', unit: '第五单元', topic: 'JDBC 三步曲、ResultSet.next() 游标', heat: 2, examTypes: '选择/填空高频点（review-a §22）', tip: '背熟游标初始在首行之前、先 next() 再 getString' }
  ];

  DATA.pastTraceability = [
    { no: '选 5', summary: 'public class Book {} 的正确源文件名', unit: '第二知识单元', lesson: 'L02', ref: '第2讲 §1.4.7 & review-a §3', point: 'public 类名必须与 .java 文件名完全一致（Book.java）', qid: 'PAST-B05' },
    { no: '选 6', summary: 'int a=5; int b=a++ + 2; 输出 a 与 b', unit: '第二知识单元', lesson: 'L02', ref: '第2讲 §3.3.2 & review-a §7', point: '后置自增先取值参与运算再自增（a: 6, b: 7）', qid: 'PAST-B06' },
    { no: '选 7', summary: 'int a=3, b=5; int c = a > b ? a : b;', unit: '第二知识单元', lesson: 'L02', ref: '第2讲 §3.5.2', point: '三目条件运算符求较大值（5）', qid: 'PAST-B07' },
    { no: '选 8', summary: 'for (1..5) if (i==3) continue; sum+=i;', unit: '第二知识单元', lesson: 'L02', ref: '第2讲 §4.4 & review-a §8', point: 'continue 跳过当前轮仍执行 i++（1+2+4+5=12）', qid: 'PAST-B08' },
    { no: '选 9', summary: 'for (i=0; i<100; i+=2) { i++; } 输出 i', unit: '第二知识单元', lesson: 'L02', ref: '第2讲 §4.3', point: '每轮总增 3，i=99 进入后 i++=100 再 i+=2 得 102', qid: 'PAST-B09' },
    { no: '选 10', summary: '结构化程序设计的三种基本结构', unit: '第二知识单元', lesson: 'L02', ref: '第2讲 §4.1 & review-a §8', point: '顺序、选择、循环三种基本流程结构', qid: 'PAST-01' },
    { no: '选 11', summary: '关于 Java 数组的正确说法', unit: '第二知识单元', lesson: 'L02', ref: '第2讲 §5 & review-a §9', point: '数组定长、下标从 0 起、元素声明类型一致', qid: 'PAST-02' },
    { no: '选 12', summary: 'String s = "Java"; 的 s.length()', unit: '第四知识单元', lesson: 'L07', ref: '第7讲 §3.1 & review-a §10', point: 'length() 返回字符数 4，无结束符', qid: 'PAST-03' },
    { no: '选 13', summary: '非 static 实例字段创建两对象后', unit: '第三知识单元', lesson: 'L04', ref: '第4讲 §2.1–2.2 & review-a §11', point: '实例字段各对象独享 vs static 共享', qid: 'PAST-04' },
    { no: '选 14', summary: '类声明中引出实现接口的关键字', unit: '第三知识单元', lesson: 'L06', ref: '第6讲 §11.3 & review-a §16', point: 'implements 实现接口 vs extends 继承父类', qid: 'PAST-05' },
    { no: '选 15', summary: 'Java 异常处理机制的正确说法', unit: '第五知识单元', lesson: 'L09', ref: '第9讲 §1.3 & review-a §18', point: '可捕获处理、不限 main、不重跑出错句', qid: 'PAST-06' },
    { no: '选 16', summary: 'Vector<String> 存 A/B/C 调 get(0)', unit: '第四知识单元', lesson: 'L07', ref: '第7讲 §2 & review-a §17', point: 'Vector 下标从 0 起，get(0) 返回 "A"', qid: 'PAST-07' },
    { no: '选 17', summary: '按字节从文件中读取数据应选用的类', unit: '第五知识单元', lesson: 'L10', ref: '第10讲 §5.1 & review-a §21', point: 'FileInputStream 字节输入流（区分 FileReader 字符读）', qid: 'PAST-08' },
    { no: '选 18', summary: 'int[] a = {2, 4, 6}; a[1] = 9; 修改元素', unit: '第二知识单元', lesson: 'L02', ref: '第2讲 §5 & review-a §9', point: '下标从 0 起，a[1] 修改第 2 个元素得 2, 9, 6', qid: 'PAST-09' },
    { no: '选 19', summary: '创建 Account 对象并赋给变量 a', unit: '第三知识单元', lesson: 'L03', ref: '第3讲 §2.4.1', point: 'new Account() 实例化 vs 仅声明 / null', qid: 'PAST-10' },
    { no: '选 20', summary: '仅允许在声明类内部调用的修饰符', unit: '第三知识单元', lesson: 'L04', ref: '第4讲 §4.2 & review-a §15', point: 'private 仅本类内部可见', qid: 'PAST-11' },
    { no: '填 1', summary: 'Java 中的“简洁与”运算符', unit: '第二知识单元', lesson: 'L02', ref: '第2讲 §3.5', point: '短路逻辑与 &&', qid: 'PAST-12' },
    { no: '填 2', summary: 'int x = 7; 表达式 x / 2 的值', unit: '第二知识单元', lesson: 'L02', ref: '第2讲 §3.3.1 & review-a §6', point: '整型相除向零截断得 3', qid: 'PAST-13' },
    { no: '填 3', summary: '单行注释开头的两个相同符号', unit: '第二知识单元', lesson: 'L02', ref: '第2讲 §3.9', point: '单行注释 //', qid: 'PAST-14' },
    { no: '填 4', summary: '声明源文件所属包的关键字', unit: '第三知识单元', lesson: 'L06', ref: '第6讲 §12', point: 'package（源文件首句）', qid: 'PAST-15' },
    { no: '填 5', summary: '实例方法中引用当前对象的关键字', unit: '第三知识单元', lesson: 'L05', ref: '第5讲 §3.1 & review-a §11', point: 'this 引用当前对象', qid: 'PAST-16' },
    { no: '填 6', summary: '声明抽象类使用的关键字', unit: '第三知识单元', lesson: 'L04', ref: '第4讲 §1.1 & review-a §16', point: 'abstract 修饰抽象类', qid: 'PAST-17' },
    { no: '填 7', summary: 's = "Java"; s.substring(0, 2)', unit: '第四知识单元', lesson: 'L07', ref: '第7讲 §3.3', point: '左闭右开截取返回 "Ja"', qid: 'PAST-18' },
    { no: '填 8', summary: '单精度浮点型的关键字', unit: '第二知识单元', lesson: 'L02', ref: '第2讲 §2.1', point: '单精度 float vs 双精度 double', qid: 'PAST-19' },
    { no: '填 9', summary: '布尔值 true 的相反值', unit: '第二知识单元', lesson: 'L02', ref: '第2讲 §2.1 & review-a §6', point: 'boolean 相反值 false', qid: 'PAST-20' },
    { no: '填 10', summary: '存储单个字符的基本数据类型', unit: '第二知识单元', lesson: 'L02', ref: '第2讲 §2.1', point: '字符基本类型 char', qid: 'PAST-21' },
    { no: '简 1', summary: 'Java 构造方法的名称和返回类型规定及创建对象时的作用', unit: '第三知识单元', lesson: 'L03', ref: '第3讲 §2.4.2 & review-a §12', point: '与类同名 + 无返回类型（禁 void） + 对象初始化', qid: 'PAST-21B' },
    { no: '简 2', summary: '什么是方法重写？父子类例子、签名要求与作用', unit: '第三知识单元', lesson: 'L06', ref: '第5讲 §2 & 第6讲 §3.1', point: '定义 + 举例 + 同名同参权限不缩 + 运行期多态', qid: 'PAST-22' },
    { no: '简 3', summary: '保存文本：字符/字节输出流区别、举类、关闭原因', unit: '第五知识单元', lesson: 'L10', ref: '第10讲 §1–2, §5.2 & review-a §21', point: '编码字符 vs 原始字节 + FileWriter + flush/close 防丢数据与泄漏', qid: 'PAST-23' },
    { no: '阅 1', summary: 'values={2,5,4,7} 累加 if (value > 4) 及改 >= 4', unit: '第二知识单元', lesson: 'L02', ref: '第2讲 §4.3 & review-a §23–24', point: '依次加 5,7 得 12；改 >=4 后多加 4 得 16', qid: 'PAST-24' },
    { no: '阅 2', summary: 'Animal/Dog 重写 speak() 与声明/实际类型', unit: '第三知识单元', lesson: 'L06', ref: '第6讲 §3, §5 & review-a §14, §32', point: '声明类型 Animal、实际类型 Dog，执行 Dog.speak()', qid: 'PAST-25' },
    { no: '阅 3', summary: 'x=10, y=0 try-catch 除零异常输出与原因', unit: '第五知识单元', lesson: 'L09', ref: '第9讲 §1.2–1.3 & review-a §18–20', point: 'x/y 抛 ArithmeticException，catch 捕获后继续输出 done', qid: 'PAST-26' },
    { no: '设 1', summary: 'public static int sumPositive(int[] values)（15分）', unit: '第二知识单元', lesson: 'L02', ref: '第2讲 §4–5 & review-a §25–26', point: '数组大于 0 元素求和，空或无正数返 0', qid: 'PAST-27' },
    { no: '设 2*', summary: '缺页 25 分大题预判（OOP 多态综合统计）', unit: '第三+四单元', lesson: 'L06', ref: '第3–7讲 & review-a §15, §27–29', point: 'interface + abstract + 两子类 + Vector<父类> 多态汇总', qid: 'PAST-28' }
  ];

  DATA.downloads = [
    { name: '🔥 最新 B 卷高清完整精讲版（第2-8页·33题）', file: '北方工业大学Java真题模拟（B卷·第2-8页）完整精讲版.docx', fmt: 'DOCX', desc: '高清重拍最全版：补齐选5-9、更正选17、还原简答1与阅读1精确数组，含逐题步骤解析与知识点' },
    { name: '往年真题原题版（无解析·闭卷练习）', file: '往年真题原题版（无解析·第3-8页）.docx', fmt: 'DOCX', desc: '纯净无剧透原题卷，带答题框区，可直接打印闭卷自测' },
    { name: '往年真题提取与参考解析（打印版）', file: '往年真题提取与参考解析（第3-8页）.pdf', fmt: 'PDF', desc: '10 页 A4 精排，带页码与语法高亮深色 Java 代码块' },
    { name: '往年真题提取与参考解析（Word版）', file: '往年真题提取与参考解析（第3-8页）.docx', fmt: 'DOCX', desc: '可编辑 Word 文档，方便后续补充缺页笔记' },
    { name: '真题考点溯源与核心复习提纲', file: 'Java期末真题考点溯源与核心复习提纲.docx', fmt: 'DOCX', desc: '28 题逐题溯源总表 + 12 讲考频热力图 + 40 分设计万能模板' },
    { name: '3 天 Java 期末冲刺复习计划', file: '3天Java期末复习计划.md', fmt: 'MD', desc: '同步早中晚时间表与 13 份原始课件直达链接' }
  ];

  const pastAndBlueprintQs = [
    // ==================== PAST: 往年真题演练 B卷 第2-8页（33道原题 + 1道25分压轴预判 = 34题） ====================
    {
      id: 'PAST-B05', chapter: 'PAST', type: 'single', difficulty: 1,
      source: '往年真题 B卷 第2页 选5 · 第二单元 第2讲 §1.4.7',
      prompt: '【真题原题 · 选5】将以下代码保存为 Java 源文件，正确的文件名是（　　）',
      code: 'public class Book {\n}',
      options: ['Book.java', 'Notebook.java', 'Books.java', 'Book.class'],
      answer: 0,
      explanation: '源文件中声明了 `public class Book`，文件名（去掉 `.java`）必须与 `public` 类名完全一致且区分大小写，因此必须是 `Book.java`；`.class` 是编译产物后缀。'
    },
    {
      id: 'PAST-B06', chapter: 'PAST', type: 'single', difficulty: 2,
      source: '往年真题 B卷 第2页 选6 · 第二单元 第2讲 §3.3.2',
      prompt: '【真题原题 · 选6】以下程序段的输出为（　　）',
      code: 'int a = 5;\nint b = a++ + 2;\nSystem.out.print("a: " + a + ", b: " + b);',
      options: ['a: 5, b: 7', 'a: 6, b: 7', 'a: 6, b: 8', 'a: 7, b: 7'],
      answer: 1,
      explanation: '后置自增 `a++` 先交出旧值 `5` 参与加法得 `b = 5 + 2 = 7`，同时将 `a` 自增为 `6`，因此输出 `a: 6, b: 7`。'
    },
    {
      id: 'PAST-B07', chapter: 'PAST', type: 'single', difficulty: 1,
      source: '往年真题 B卷 第2页 选7 · 第二单元 第2讲 §3.5.2',
      prompt: '【真题原题 · 选7】以下程序段的输出为（　　）',
      code: 'int a = 3;\nint b = 5;\nint c = a > b ? a : b;\nSystem.out.println(c);',
      options: ['3', '5', '8', '0'],
      answer: 1,
      explanation: '条件 `3 > 5` 为 `false`，三目运算符取冒号右侧的值 `b`，即输出 `5`。'
    },
    {
      id: 'PAST-B08', chapter: 'PAST', type: 'single', difficulty: 1,
      source: '往年真题 B卷 第2页 选8 · 第二单元 第2讲 §4.4',
      prompt: '【真题原题 · 选8】以下程序段的输出为（　　）',
      code: 'int sum = 0;\nfor (int i = 1; i <= 5; i++) {\n    if (i == 3) {\n        continue;\n    }\n    sum += i;\n}\nSystem.out.println(sum);',
      options: ['3', '8', '12', '15'],
      answer: 2,
      explanation: '`i == 3` 时执行 `continue` 跳过本轮累加但仍执行 `i++`，累加结果为 `1 + 2 + 4 + 5 = 12`。'
    },
    {
      id: 'PAST-B09', chapter: 'PAST', type: 'single', difficulty: 2,
      source: '往年真题 B卷 第2页 选9 · 第二单元 第2讲 §4.3',
      prompt: '【真题原题 · 选9（高频陷阱）】以下程序段的输出为（　　）',
      code: 'int i;\nfor (i = 0; i < 100; i += 2) {\n    i++;\n}\nSystem.out.println(i);',
      options: ['0', '100', '101', '102'],
      answer: 3,
      explanation: '每轮循环体 `i++` 加 1，步进 `i += 2` 再加 2，总增量 +3，条件检查序列为 `0, 3, ..., 96, 99`。当 `i = 99`（< 100）进入最后一轮：`i++` 得 `100`，回到 `for` 头部执行 `i += 2` 得 `102`，随后 `102 < 100` 为假退出，最终输出 `102`！'
    },
    {
      id: 'PAST-01', chapter: 'PAST', type: 'single', difficulty: 1,
      source: '往年真题 第3页 选10 · 第二单元 第2讲 §4.1',
      prompt: '【真题原题 · 选10】结构化程序设计的三种基本结构为（　　）',
      options: [
        '顺序结构、选择结构、跳转结构',
        '顺序结构、选择结构、循环结构',
        '顺序结构、嵌套结构、递归结构',
        '数组结构、对象结构、循环结构'
      ],
      answer: 1,
      explanation: '结构化程序设计的三种基本控制结构是顺序结构、选择（分支）结构和循环结构（对应第 2 讲 §4.1 与 review-a §8）。'
    },
    {
      id: 'PAST-02', chapter: 'PAST', type: 'single', difficulty: 1,
      source: '往年真题 第3页 选11 · 第二单元 第2讲 §5',
      prompt: '【真题原题 · 选11】以下关于 Java 数组的说法，正确的是（　　）',
      options: [
        '数组创建后，长度可以随意改变',
        '同一个数组的元素具有相同的声明类型',
        '数组下标从 1 开始',
        '同一个数组可以直接混存基本类型值和对象引用'
      ],
      answer: 1,
      explanation: 'Java 数组创建后长度固定、下标从 0 开始，且同一数组内所有元素具有相同的声明类型。'
    },
    {
      id: 'PAST-03', chapter: 'PAST', type: 'single', difficulty: 1,
      source: '往年真题 第3页 选12 · 第四单元 第7讲 §3.1',
      prompt: '【真题原题 · 选12】执行 `String s = "Java";` 后，`s.length()` 的返回值为（　　）',
      options: ['3', '5', '4', '0'],
      answer: 2,
      explanation: '`"Java"` 共 4 个字符，`String.length()` 直接返回字符个数 4（不像 C 字符数组包含末尾 `\'\\0\'`）。'
    },
    {
      id: 'PAST-04', chapter: 'PAST', type: 'single', difficulty: 1,
      source: '往年真题 第3页 选13 · 第三单元 第4讲 §2.1–2.2',
      prompt: '【真题原题 · 选13】某类的实例字段没有使用 `static` 修饰，创建该类的两个对象后，下列说法正确的是（　　）',
      options: [
        '每个对象各有一份该实例字段',
        '两个对象始终共用同一份该实例字段',
        '该实例字段只能在类外访问',
        '修改一个对象中的该字段会自动修改另一个对象中的该字段'
      ],
      answer: 0,
      explanation: '没有 `static` 修饰的实例字段属于各个独立对象，每个对象各持有一份，互不影响；只有 `static` 静态字段才由类的所有对象共享。'
    },
    {
      id: 'PAST-05', chapter: 'PAST', type: 'single', difficulty: 1,
      source: '往年真题 第3页 选14 · 第三单元 第6讲 §11.3',
      prompt: '【真题原题 · 选14】在一个类的声明中，使用哪个关键字引出该类要实现的接口？（　　）',
      options: ['throw', 'return', 'extends', 'implements'],
      answer: 3,
      explanation: '类继承父类用 `extends`，类实现一个或多个接口用 `implements`。'
    },
    {
      id: 'PAST-06', chapter: 'PAST', type: 'single', difficulty: 1,
      source: '往年真题 第3页 选15 · 第五单元 第9讲 §1.3',
      prompt: '【真题原题 · 选15】关于 Java 的异常处理，下列说法正确的是（　　）',
      options: [
        '程序一旦发生异常，就一定立即结束',
        '程序可以捕获并处理异常',
        '所有异常都只能在 main 方法中处理',
        '处理异常后，程序会自动重新执行出错的语句'
      ],
      answer: 1,
      explanation: 'Java 可在任意合适的方法内通过 `try-catch` 捕获并处理异常；处理后程序继续向下执行，不会立即崩溃，也不会自动重跑出错语句。'
    },
    {
      id: 'PAST-07', chapter: 'PAST', type: 'single', difficulty: 1,
      source: '往年真题 第3页 选16 · 第四单元 第7讲 §2',
      prompt: '【真题原题 · 选16】一个 `Vector<String>` 依次存有 `"A"`、`"B"`、`"C"`。调用 `get(0)` 返回（　　）',
      options: ['"B"', '"C"', '"A"', 'null'],
      answer: 2,
      explanation: '`Vector` 下标从 0 开始，依次添加 `"A"`、`"B"`、`"C"` 后，`get(0)` 返回第一个元素 `"A"`。'
    },
    {
      id: 'PAST-08', chapter: 'PAST', type: 'single', difficulty: 1,
      source: '往年真题 B卷 第4页 选17 · 第五单元 第10讲 §5.1',
      prompt: '【真题原题 · 选17】如果要按字节从文件中读取数据，应选择（　　）',
      options: ['FileWriter', 'FileOutputStream', 'FileReader', 'FileInputStream'],
      answer: 3,
      explanation: '抓关键词「按字节」+「读取」：`Stream` 为字节流、`Input` 为输入读取，因此选 `FileInputStream`（`FileReader` 是按字符读文本）。'
    },
    {
      id: 'PAST-09', chapter: 'PAST', type: 'single', difficulty: 1,
      source: '往年真题 B卷 第4页 选18 · 第二单元 第2讲 §5',
      prompt: '【真题原题 · 选18】给定 `int[] a = {2, 4, 6};`，执行 `a[1] = 9;` 后，`a` 中元素的顺序为（　　）',
      options: ['2, 9, 6', '9, 4, 6', '2, 4, 9', '2, 4, 6'],
      answer: 0,
      explanation: '数组下标从 0 开始，`a[0]=2`、`a[1]=4`、`a[2]=6`。执行 `a[1] = 9` 后仅修改第 2 个元素，结果为 `2, 9, 6`。'
    },
    {
      id: 'PAST-10', chapter: 'PAST', type: 'single', difficulty: 1,
      source: '往年真题 第4页 选19 · 第三单元 第3讲 §2.4.1',
      prompt: '【真题原题 · 选19】某程序中的 `Account` 是一个有无参构造方法的普通类。下列哪条语句创建了 `Account` 对象并赋给变量 `a`？（　　）',
      options: [
        'Account a;',
        'Account a = null;',
        'Account a = new Account();',
        'Account a = Account;'
      ],
      answer: 2,
      explanation: '只有使用 `new 构造方法()` 才会在内存中分配对象空间并完成初始化；`Account a;` 仅声明引用，`= null` 表示空引用。'
    },
    {
      id: 'PAST-11', chapter: 'PAST', type: 'single', difficulty: 1,
      source: '往年真题 第4页 选20 · 第三单元 第4讲 §4.2',
      prompt: '【真题原题 · 选20】某个实例方法只允许在声明它的类内部调用，通常应使用的访问修饰符是（　　）',
      options: ['public', 'private', 'protected', 'static'],
      answer: 1,
      explanation: '`private` 将访问权限严格限制在声明该成员的本类内部；`static` 不是访问控制修饰符。'
    },

    // Real Exam Fill-in-the-Blank 1..10
    {
      id: 'PAST-12', chapter: 'PAST', type: 'fill', difficulty: 1,
      source: '往年真题 第4页 填1 · 第二单元 第2讲 §3.5',
      prompt: '【真题填空 · 第1题】Java 中的“简洁与”（短路逻辑与）运算符是 ______。',
      expected: ['&&'],
      displayAnswer: '&&',
      placeholder: '请输入你的答案',
      explanation: 'Java 逻辑运算中 `&&` 是简洁与（短路与），`||` 是简洁或（短路或）；单个 `&`、`|` 是非简洁逻辑运算符。'
    },
    {
      id: 'PAST-13', chapter: 'PAST', type: 'fill', difficulty: 1,
      source: '往年真题 第4页 填2 · 第二单元 第2讲 §3.3.1',
      prompt: '【真题填空 · 第2题】已知 `int x = 7;`，表达式 `x / 2` 的值是 ______。',
      expected: ['3'],
      displayAnswer: '3',
      placeholder: '请输入你的答案',
      explanation: '两个 `int` 相除执行整数除法并向零截断，因此 `7 / 2 == 3`（不是 `3.5`）。'
    },
    {
      id: 'PAST-14', chapter: 'PAST', type: 'fill', difficulty: 1,
      source: '往年真题 第4页 填3 · 第二单元 第2讲 §3.9',
      prompt: '【真题填空 · 第3题】Java 单行注释以两个相同的符号开头，这两个符号连写为 ______。',
      expected: ['//'],
      displayAnswer: '//',
      placeholder: '请输入你的答案',
      explanation: '单行（行）注释使用 `//`，多行（块）注释使用 `/* ... */`。'
    },
    {
      id: 'PAST-15', chapter: 'PAST', type: 'fill', difficulty: 1,
      source: '往年真题 第4页 填4 · 第三单元 第6讲 §12',
      prompt: '【真题填空 · 第4题】Java 源文件中，用于声明该文件所属包的关键字是 ______。',
      expected: ['package'],
      displayAnswer: 'package',
      placeholder: '请输入你的答案',
      explanation: '`package` 用于声明编译单元所属的包，必须位于源文件的第一条语句且至多出现一次。'
    },
    {
      id: 'PAST-16', chapter: 'PAST', type: 'fill', difficulty: 1,
      source: '往年真题 第4页 填5 · 第三单元 第5讲 §3.1',
      prompt: '【真题填空 · 第5题】在实例方法中，引用当前对象的关键字是 ______。',
      expected: ['this'],
      displayAnswer: 'this',
      placeholder: '请输入你的答案',
      explanation: '`this` 代表当前正在调用该实例方法的对象本身，常用于区分成员变量与同名形参。'
    },
    {
      id: 'PAST-17', chapter: 'PAST', type: 'fill', difficulty: 1,
      source: '往年真题 第4页 填6 · 第三单元 第4讲 §1.1',
      prompt: '【真题填空 · 第6题】声明抽象类时，需要使用关键字 ______。',
      expected: ['abstract'],
      displayAnswer: 'abstract',
      placeholder: '请输入你的答案',
      explanation: '使用 `abstract class 类名` 声明抽象类，抽象类不能直接实例化。'
    },
    {
      id: 'PAST-18', chapter: 'PAST', type: 'fill', difficulty: 1,
      source: '往年真题 第4页 填7 · 第四单元 第7讲 §3.3',
      prompt: '【真题填空 · 第7题】已知 `String s = "Java";`，`s.substring(0, 2)` 返回的字符串是 ______。',
      expected: ['"Ja"', 'Ja'],
      displayAnswer: '"Ja"',
      placeholder: '请输入你的答案',
      explanation: '`substring(beginIndex, endIndex)` 采用左闭右开 `[0, 2)`，取出下标 0 和 1 处的字符，返回 `"Ja"`。'
    },
    {
      id: 'PAST-19', chapter: 'PAST', type: 'fill', difficulty: 1,
      source: '往年真题 第4页 填8 · 第二单元 第2讲 §2.1',
      prompt: '【真题填空 · 第8题】Java 中，单精度浮点型的关键字是 ______。',
      expected: ['float'],
      displayAnswer: 'float',
      placeholder: '请输入你的答案',
      explanation: '单精度浮点型是 `float`（32 位），双精度浮点型是 `double`（64 位）。'
    },
    {
      id: 'PAST-20', chapter: 'PAST', type: 'fill', difficulty: 1,
      source: '往年真题 第4页 填9 · 第二单元 第2讲 §2.1',
      prompt: '【真题填空 · 第9题】Java 中，布尔值 `true` 的相反值是 ______。',
      expected: ['false'],
      displayAnswer: 'false',
      placeholder: '请输入你的答案',
      explanation: '`boolean` 类型只有 `true` 和 `false` 两个值（全小写）。'
    },
    {
      id: 'PAST-21', chapter: 'PAST', type: 'fill', difficulty: 1,
      source: '往年真题 第4页 填10 · 第二单元 第2讲 §2.1',
      prompt: '【真题填空 · 第10题】Java 中，用于存储单个字符的基本数据类型是 ______。',
      expected: ['char'],
      displayAnswer: 'char',
      placeholder: '请输入你的答案',
      explanation: '`char` 是用于存储单个 Unicode 字符（16 位）的基本数据类型。'
    },

    // Real Exam Short-Answer Q1, Q2 & Q3
    {
      id: 'PAST-21B', chapter: 'PAST', type: 'short', difficulty: 2,
      source: '往年真题 B卷 第5页 简1（5分） · 第三单元 第3讲 §2.4.2',
      prompt: '【真题简答 · 第1题（5分）】Java 构造方法的名称和返回类型各有什么规定？创建对象时，构造方法主要用来做什么？',
      placeholder: '按「名称规定 → 返回类型规定 → 创建对象时的主要作用」分条作答...',
      checklist: [
        '【名称规定 1.5分】构造方法的方法名必须与所在类的类名完全一致（严格区分大小写）',
        '【返回类型规定 1.5分】构造方法不声明任何返回类型，连 void 也不能写（写了返回类型会变成普通方法）',
        '【主要作用 2分】在使用 new 创建对象时由系统自动调用，主要用来完成新对象的初始化工作（为成员变量赋初值、建立合法初始状态）'
      ],
      modelAnswer: '1. 名称规定：构造方法的方法名必须与所在类的类名完全一致（区分大小写）。\n2. 返回类型规定：构造方法不能声明任何返回类型，连 void 也不能写（如果写了 void 或其他返回类型，编译器会把它视为普通方法而非构造方法）。\n3. 主要作用：在使用 new 创建对象时由系统自动调用，主要用来完成新对象的初始化工作（如为字段赋初值、校验初始参数并建立对象合法的初始状态）。',
      explanation: '审题精准拆出三问（名称规定 + 返回类型规定 + 作用），分条答满即可稳拿 5 分！'
    },
    {
      id: 'PAST-22', chapter: 'PAST', type: 'short', difficulty: 2,
      source: '往年真题 第5页 简2（5分） · 第三单元 第5–6讲',
      prompt: '【真题简答 · 第2题（5分）】什么是方法重写？结合一个父类和子类的例子，说明重写的方法签名有什么要求，以及重写能起到什么作用。可用文字描述，无需写完整代码。',
      placeholder: '按「定义 → 签名要求 → 父子类举例 → 作用」四点作答...',
      checklist: [
        '【定义 1分】准确说明：子类重新定义并实现从父类继承来的同名实例方法（方法覆盖 / Override）',
        '【签名要求 1.5分】说明方法名相同、参数列表相同，返回类型兼容，且子类访问权限不能比父类更严格（不能缩小）',
        '【举例 1分】给出清晰父子类例子（如父类 Animal 的 speak() 与子类 Dog 重写的 speak()）',
        '【作用 1.5分】说明作用：子类可定制/扩展父类行为，并配合父类引用指向子类对象实现运行期多态，增强扩展性'
      ],
      modelAnswer: '1. 定义：方法重写（Override）是指子类重新实现从父类继承来的实例方法。\n2. 方法签名与规则要求：子类重写的方法与父类方法必须方法名相同、参数列表完全相同，返回类型满足重写兼容规则，且访问权限不能比父类更严格（不能缩小）。\n3. 举例：父类 Animal 定义 speak() 输出 "animal"，子类 Dog 继承 Animal 并重写 speak() 输出 "dog"。\n4. 作用：既能让子类按自身特征定制行为，又能在使用父类引用指向不同子类对象时触发运行时多态（动态绑定），提高程序的可扩展性与代码复用性。',
      explanation: '简答题建议严格采用「定义 + 规则 + 例子 + 作用」分条书写，阅卷老师一眼就能找齐全部 5 分踩分点！'
    },
    {
      id: 'PAST-23', chapter: 'PAST', type: 'short', difficulty: 2,
      source: '往年真题 第5页 简3（5分） · 第五单元 第10讲',
      prompt: '【真题简答 · 第3题（5分）】一个程序要把文本保存到文件中。请说明字符输出流与字节输出流处理的数据有什么区别，举出一个适用的 Java 字符输出类，并说明写完后要怎样处理该流以及这样做的原因。',
      placeholder: '按「区别 → 举出字符输出类 → 写完如何处理 → 原因」四点作答...',
      checklist: [
        '【区别 1.5分】字符输出流（Writer）以字符为单位并处理字符编码，适合纯文本；字节输出流（OutputStream）以原始字节为单位，适合图片/二进制文件',
        '【举例 1分】准确举出至少一个适用字符输出类：FileWriter（或 BufferedWriter、OutputStreamWriter、PrintWriter）',
        '【处理方式 1分】写完后应刷新缓冲区并关闭流（调用 flush() 与 close()，或使用 try-with-resources 自动关闭）',
        '【原因 1.5分】两点原因：① 将缓冲区暂存数据全部落盘，防止文本丢失或截断；② 释放操作系统文件句柄等底层资源，避免资源泄漏'
      ],
      modelAnswer: '1. 区别：字符输出流（Writer 体系）以字符为单位写出数据，会自动结合字符编码转换，适合处理文本文件；字节输出流（OutputStream 体系）以原始字节（byte）为单位写出二进制数据，不做编码转换，适合图片、音视频等任意二进制文件。\n2. 适用字符输出类：FileWriter（或 BufferedWriter）。\n3. 写完后的处理：刷新缓冲区并关闭输出流（调用 flush() 和 close()，或直接使用 try-with-resources 语句自动关闭）。\n4. 原因：① 确保仍在内存缓冲区中的数据全部写入磁盘文件，防止数据丢失；② 及时释放操作系统文件句柄等系统资源，防止资源泄漏。',
      explanation: '本题同时命中第 10 讲字节/字符流分类与 `review-a §21` 资源关闭，四个得分点缺一不可！'
    },

    // Real Exam Code Reading Q1, Q2, Q3
    {
      id: 'PAST-24', chapter: 'PAST', type: 'code_output', difficulty: 2,
      source: '往年真题 B卷 第6页 阅1（5分） · 第二单元 第2讲',
      prompt: '【真题阅读 · 第1题（5分）】阅读下列代码，写出：(1) 原条件 `value > 4` 下的输出；(2) 把判断条件改成 `value >= 4` 后的输出（两个数字用 `,` 或 `/` 分隔），并默答实际加入元素顺序：',
      code: 'int[] values = {2, 5, 4, 7};\nint total = 0;\nfor (int value : values) {\n    if (value > 4) { // 第(2)问改为 value >= 4\n        total += value;\n    }\n}\nSystem.out.println(total);',
      expected: ['12,16', '12, 16', '12 / 16', '12/16', '12 16'],
      displayAnswer: '12, 16',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '原条件 `value > 4`：依次检查 2（跳过）、5（加入，total=5）、4（4 > 4 为假，跳过）、7（加入，total=12）。加入顺序：5, 7；输出 `12`。',
        '改为 `value >= 4`：元素 4 也满足条件被加入（加入顺序：5, 4, 7），输出 `5 + 4 + 7 = 16`。'
      ],
      explanation: '此类阅读题必考 `>` 与 `>=` 的临界元素变化：原题数组 `{2, 5, 4, 7}` 中 `4` 恰好是临界值，按顺序写出 `5, 7` → `12` 与改写后的 `16` 即可拿满 5 分！'
    },
    {
      id: 'PAST-25', chapter: 'PAST', type: 'code_output', difficulty: 2,
      source: '往年真题 第7页 阅2（5分） · 第三单元 第6讲',
      prompt: '【真题阅读 · 第2题（5分）】写出程序输出的两行内容（用 `/` 或换行分隔），并在脑中默答第(2)问：`second` 的声明类型、实际类型与执行方法所属类：',
      code: 'class Animal {\n    void speak() {\n        System.out.println("animal");\n    }\n}\nclass Dog extends Animal {\n    @Override\n    void speak() {\n        System.out.println("dog");\n    }\n}\nclass Test {\n    public static void main(String[] args) {\n        Animal first = new Animal();\n        Animal second = new Dog();\n        first.speak();\n        second.speak();\n    }\n}',
      expected: ['animal\ndog', 'animal / dog', 'animal/dog'],
      displayAnswer: 'animal\ndog',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '`first` 声明类型与实际类型均为 `Animal`，`first.speak()` 输出 `animal`。',
        '`second` 的声明类型是 `Animal`，指向对象的实际类型是 `Dog`。',
        '编译时检查 `Animal` 存在 `speak()` 通过；运行时按实际类型 `Dog` 动态绑定，执行 `Dog` 类重写的 `speak()`，输出 `dog`。'
      ],
      explanation: '与 `review-a §14/§32` 几乎完全一致：声明类型看左边（`Animal`），实际类型看右边（`Dog`），执行子类 `Dog` 重写的方法。'
    },
    {
      id: 'PAST-26', chapter: 'PAST', type: 'code_output', difficulty: 2,
      source: '往年真题 第8页 阅3（5分） · 第五单元 第9讲',
      prompt: '【真题阅读 · 第3题（5分）】按顺序写出程序输出的两行内容（用 `/` 或换行分隔），并默答第(2)问：引发异常的表达式、原因及处理代码块：',
      code: 'int x = 10;\nint y = 0;\ntry {\n    System.out.println(x / y);\n} catch (ArithmeticException e) {\n    System.out.println("error");\n}\nSystem.out.println("done");',
      expected: ['error\ndone', 'error / done', 'error/done'],
      displayAnswer: 'error\ndone',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '`try` 中计算 `x / y`（`10 / 0`）发生整数除以 0，抛出 `ArithmeticException`，`println` 未执行。',
        '异常被紧随的 `catch (ArithmeticException e)` 代码块捕获，输出 `error`。',
        '异常已处理，程序正常继续执行 `try-catch` 之后的语句，输出 `done`。'
      ],
      explanation: '第(2)问完整答法：表达式 `x / y` 引发异常；原因是整型除法除数为 0 抛出 `ArithmeticException`；由 `catch (ArithmeticException e)` 代码块捕获处理。'
    },

    // Real Exam Design Q1 (15pt) + Predicted Q2 (25pt)
    {
      id: 'PAST-27', chapter: 'PAST', type: 'design', difficulty: 2,
      points: 15,
      source: '往年真题 第8页 设1（15分） · 第二单元 第2讲',
      prompt: '【真题设计 · 第1题（15分）】编写方法 `public static int sumPositive(int[] values)`，计算数组中所有大于 0 的元素之和。假设数组非 `null`，数组为空或没有正数时返回 0。只需编写方法体，无需输入输出。\n例如，数组为 `{-2, 3, 0, 5, -1}`，返回 `8`。',
      starterCode: 'public static int sumPositive(int[] values) {\n    // 在此编写方法体\n}',
      checklist: [
        '方法签名完全一致：`public static int sumPositive(int[] values)`',
        '初始化累加变量 `int sum = 0;`（天然满足空数组或无正数时返回 0）',
        '完整遍历数组 `values`（增强 for 或下标 for 均可）',
        '严格判断正数条件 `if (value > 0)`（注意 0 不是正数，不加等号）并累加 `sum += value;`',
        '循环结束后 `return sum;`，代入 `{-2, 3, 0, 5, -1}` 验算返回 `8`'
      ],
      referenceCode: 'public static int sumPositive(int[] values) {\n    int sum = 0;\n    for (int value : values) {\n        if (value > 0) {\n            sum += value;\n        }\n    }\n    return sum;\n}',
      explanation: '15 分送分大题！牢记先核对方法签名与返回类型，再抓牢边界（`> 0` 不含 0，空数组返回 0），最后拿题目给的样例手动走一遍！'
    },
    {
      id: 'PAST-28', chapter: 'PAST', type: 'design', difficulty: 3,
      points: 25,
      source: '缺页25分大题高概率预判（对标 review-a §15 & §27–29） · 第三+四单元',
      prompt: '【25分压轴设计预判 · 多态+封装综合题】设计一个校园停车计费统计程序 `ParkingDemo.java`：\n1. 定义接口 `Billable`，含抽象方法 `int fee()`；\n2. 定义抽象类 `Vehicle implements Billable`，含私有字段 `hours`（`int`）、构造方法 `Vehicle(int hours)`（若 `hours < 0` 抛 `IllegalArgumentException`）以及 `getHours()`；\n3. 定义两个子类：`Car`（每小时 4 元）和 `Truck`（每小时 7 元），均通过 `super(hours)` 初始化并重写 `public int fee()`；\n4. 在 `public class ParkingDemo` 的 `main` 中创建 `Vector<Vehicle>`，加入 `new Car(3)` 与 `new Truck(2)`，多态遍历累加总费用并输出（应为 `26`）。',
      starterCode: 'import java.util.Vector;\n\ninterface Billable {\n    // ...\n}\n\nabstract class Vehicle implements Billable {\n    // 私有字段 + 带校验构造方法 + getter\n}\n\nclass Car extends Vehicle {\n    // ...\n}\n\nclass Truck extends Vehicle {\n    // ...\n}\n\npublic class ParkingDemo {\n    public static void main(String[] args) {\n        // Vector<Vehicle> 多态遍历求和\n    }\n}',
      checklist: [
        '接口 `Billable` 声明 `int fee();`',
        '抽象类 `Vehicle implements Billable` 含 `private int hours;`、构造方法拦截 `hours < 0` 抛 `IllegalArgumentException`、以及 `public int getHours()`',
        '`Car` 与 `Truck` 均 `extends Vehicle`，构造首行调用 `super(hours);`',
        '两子类均以 `public int fee()`（必须写 `public`）分别返回 `4 * getHours()` 和 `7 * getHours()`',
        '`ParkingDemo.main` 用 `Vector<Vehicle>` 添加 `new Car(3)`、`new Truck(2)`，多态遍历求和并输出 `26`'
      ],
      referenceCode: 'import java.util.Vector;\n\ninterface Billable {\n    int fee();\n}\n\nabstract class Vehicle implements Billable {\n    private int hours;\n\n    public Vehicle(int hours) {\n        if (hours < 0) {\n            throw new IllegalArgumentException("停车时长不能为负数");\n        }\n        this.hours = hours;\n    }\n\n    public int getHours() {\n        return hours;\n    }\n}\n\nclass Car extends Vehicle {\n    public Car(int hours) {\n        super(hours);\n    }\n\n    @Override\n    public int fee() {\n        return 4 * getHours();\n    }\n}\n\nclass Truck extends Vehicle {\n    public Truck(int hours) {\n        super(hours);\n    }\n\n    @Override\n    public int fee() {\n        return 7 * getHours();\n    }\n}\n\npublic class ParkingDemo {\n    public static void main(String[] args) {\n        Vector<Vehicle> list = new Vector<>();\n        list.add(new Car(3));\n        list.add(new Truck(2));\n        int total = 0;\n        for (Vehicle v : list) {\n            total += v.fee();\n        }\n        System.out.println(total); // 26\n    }\n}',
      explanation: '这道 25 分压轴题完美融合了封装不变量（`hours < 0` 拦截）、接口、抽象类、`super` 构造链、重写 `public` 权限与 `Vector<父类>` 多态遍历，和 `DeviceDemo` 一起练熟即可稳拿压轴大题！'
    },

    // ==================== 补强 REV：高频填空 (5 题) + 高频简答 (3 题) ====================
    {
      id: 'REV-F1', chapter: 'REV', type: 'fill', difficulty: 1,
      source: 'review-a §16 · 高频填空押题',
      prompt: '【高频填空】在 Java 类声明中，表示继承父类的关键字是 `extends`，表示实现接口的关键字是 ______。',
      expected: ['implements'],
      displayAnswer: 'implements',
      placeholder: '请输入你的答案',
      explanation: '类用 `extends` 单继承父类，用 `implements` 实现一个或多个接口。'
    },
    {
      id: 'REV-F2', chapter: 'REV', type: 'fill', difficulty: 1,
      source: 'review-a §16 · 高频填空押题',
      prompt: '【高频填空】在子类构造方法中，用来显式调用父类构造方法的关键字是 ______。',
      expected: ['super', 'super()'],
      displayAnswer: 'super',
      placeholder: '请输入你的答案',
      explanation: '子类构造首行用 `super(...)` 调用父类构造方法；用 `this(...)` 调用本类重载构造方法。'
    },
    {
      id: 'REV-F3', chapter: 'REV', type: 'fill', difficulty: 1,
      source: 'review-a §22 · 高频填空押题',
      prompt: '【高频填空】启动一个新的 Java 线程，应当调用 `Thread` 对象的 ______ 方法（填方法名，可带或不带括号）。',
      expected: ['start', 'start()'],
      displayAnswer: 'start()',
      placeholder: '请输入你的答案',
      explanation: '必须调用 `start()` 启动新线程；直接调用 `run()` 只是在当前线程进行普通方法调用。'
    },
    {
      id: 'REV-F4', chapter: 'REV', type: 'fill', difficulty: 1,
      source: 'review-a §22 & 第12讲 · 高频填空押题',
      prompt: '【高频填空】在 JDBC 查询中，刚获取的 `ResultSet` 游标位于第一行之前，需先调用 `rs.`______ 方法将其移动到下一行。',
      expected: ['next', 'next()'],
      displayAnswer: 'next()',
      placeholder: '请输入你的答案',
      explanation: '`rs.next()` 返回 `true` 时表示游标已成功移到有效数据行，此时方可调用 `getInt()`/`getString()`。'
    },
    {
      id: 'REV-F5', chapter: 'REV', type: 'fill', difficulty: 1,
      source: 'review-a §10 · 高频填空押题',
      prompt: '【高频填空】已知 `String s = "robot";`，表达式 `s.charAt(2)` 的返回值是字符 ______（填单字符或带单引号）。',
      expected: ['b', "'b'"],
      displayAnswer: "'b'",
      placeholder: '请输入你的答案',
      explanation: '`charAt` 下标从 0 开始：`0:r, 1:o, 2:b`，返回 `char` 类型的 `\'b\'`。'
    },
    {
      id: 'REV-S1', chapter: 'REV', type: 'short', difficulty: 2,
      source: '第1讲 §2.1 & review-a §2 · 高频简答押题（对标真题简答1）',
      prompt: '【高频简答（5分）】请说明 JDK、JRE 与 JVM 三者的含义与包含关系，并说明 `.java` 源文件是如何被编译和运行以及 Java 为何能实现平台无关性。',
      placeholder: '按「三者定义 → 包含关系 → 编译运行流程 → 平台无关原因」作答...',
      checklist: [
        '【三者含义 2分】JDK 是 Java 开发工具包（含 javac 等开发工具）；JRE 是 Java 运行环境；JVM 是执行字节码的 Java 虚拟机',
        '【包含关系 1分】明确指出层级包含关系：JDK 包含 JRE，JRE 包含 JVM（JDK ⊃ JRE ⊃ JVM）',
        '【编译运行 1分】用 javac 将 .java 编译为 .class 字节码，再用 java 命令启动 JVM 执行字节码',
        '【跨平台原因 1分】JVM 屏蔽了底层操作系统和硬件差异，同一份字节码可在不同平台的 JVM 上运行'
      ],
      modelAnswer: '1. 含义：JDK（Java Development Kit）面向开发，包含 javac 编译器等工具及运行环境；JRE（Java Runtime Environment）是运行 Java 程序所需的环境（含核心类库与 JVM）；JVM（Java Virtual Machine）负责加载并执行字节码。\n2. 包含关系：JDK 包含 JRE，JRE 包含 JVM（JDK → JRE → JVM）。\n3. 编译与运行：开发时先通过 javac 将 .java 源文件编译生成 .class 字节码文件，再通过 java 命令启动 JVM 执行 .class（运行字节码无需重编回 .java）。\n4. 跨平台原因：字节码与具体操作系统无关，由各平台对应的 JVM 负责解释/执行为本机指令，从而实现平台无关性。',
      explanation: '对应第一知识单元核心简答押题，务必答出 `JDK → JRE → JVM` 和“字节码 + JVM 屏蔽平台差异”。'
    },
    {
      id: 'REV-S2', chapter: 'REV', type: 'short', difficulty: 2,
      source: '第3讲 §2.4 & review-a §12 · 高频简答押题（对标真题简答1）',
      prompt: '【高频简答（5分）】Java 中构造方法和普通方法在声明与调用上有什么区别？创建对象时构造方法主要起什么作用？如果不写任何构造方法会怎样？',
      placeholder: '按「声明区别 → 调用时机 → 主要作用 → 默认构造规则」四点作答...',
      checklist: [
        '【声明区别 1.5分】构造方法名必须与类名完全一致，且不声明任何返回类型（也不能写 void）；普通方法有返回类型且名称自定义',
        '【调用区别 1分】构造方法在 new 创建对象时由系统自动调用，一般不通过 对象.方法() 直接调用',
        '【主要作用 1.5分】完成新创建对象的初始化工作（赋初值、建立对象合法初始状态）',
        '【默认构造规则 1分】未定义任何构造时系统提供默认空无参构造；一旦自定义任意构造，系统不再自动生成无参构造'
      ],
      modelAnswer: '1. 声明区别：构造方法的方法名必须与类名完全相同，且不能声明任何返回类型（连 void 也不能写）；普通方法可以自定义名称，且必须声明返回类型（无返回值写 void）。\n2. 调用区别：构造方法在使用 new 创建对象时由系统自动调用，不能像普通方法那样通过对象名直接显式调用。\n3. 主要作用：负责为新建对象执行初始化工作，给字段赋初值并建立合法初始状态。\n4. 默认规则：若类中未定义任何构造方法，编译器会自动提供一个空无参构造方法；一旦程序员自定义了任何构造方法，系统将不再自动生成默认无参构造方法。',
      explanation: '这道题与第 5 页重度虚焦的简答第 1 题轮廓高度吻合，务必滚瓜烂熟！'
    },
    {
      id: 'REV-S3', chapter: 'REV', type: 'short', difficulty: 2,
      source: '第3讲 §1.2 & review-a §15, §36 · 高频简答押题',
      prompt: '【高频简答（5分）】什么是面向对象中的封装？结合一个“账户余额不能为负数”的例子，说明在 Java 类中应如何通过访问控制与方法实现封装并保护数据安全。',
      placeholder: '按「封装概念 → private 隐藏 → 构造与 setter 校验 → 好处」作答...',
      checklist: [
        '【概念 1分】将数据（字段）与操作数据的方法封装在类内部，隐藏内部实现细节，只对外暴露受控接口',
        '【字段隐藏 1分】将 balance 字段声明为 private，禁止外部代码直接修改赋值',
        '【入口校验 2分】在构造方法与 setBalance/withdraw 等修改方法赋值前先校验（如 newBalance < 0 则抛出 IllegalArgumentException 拒绝修改并保留原值）',
        '【好处 1分】保护对象不变量不被破坏，降低耦合度、提高安全性与可维护性'
      ],
      modelAnswer: '1. 概念：封装是指将类的属性（数据）和基于数据的操作包装在一起，隐藏内部状态，仅允许外部通过受授权的方法与对象交互。\n2. 举例实现：在账户类 Account 中将余额字段设为 private double balance; 阻止外部直接改写；在构造方法和 setBalance(double newBalance) 等公开方法中，写入字段前先检查 if (newBalance < 0) 则抛出 IllegalArgumentException，拒绝非法赋值并保持原合法余额不变。\n3. 作用：有效保护类的核心不变量、减少外部误用风险，降低系统复杂度并提升可维护性。',
      explanation: '与 `review-a §15` 和 `§36–37` 完全同步，既能答简答题也能直接写成代码设计题！'
    }
  ];

  DATA.questions.push(...pastAndBlueprintQs);
})();
