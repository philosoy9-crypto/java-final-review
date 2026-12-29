(function () {
  const DATA = window.JAVA_REVIEW_DATA;

  // Tomorrow's 08:30 - 14:30 Library Golden 6-Hour Sprint Plan
  DATA.librarySprint = {
    title: '📚 明天图书馆 08:30 ～ 14:30（6 小时黄金保底冲刺日程）',
    subtitle: '策略：优先吃满客观题（选择 20 + 填空 10 = 30 分）+ 程序阅读（15 分）+ 简答模板（15 分）+ 编程保底步骤分（15～25 分）→ 稳稳 70～85+！',
    blocks: [
      { id: 'lib-1', time: '08:30 - 09:30', title: '客观填空 10 分锁死 + 必考单选首轮', detail: '进「🛡️ 客观题抢分专场」先刷完『仅填空 (43题)』，再切『🔥 只看★★★必考章』刷单选，确保基础零失误。' },
      { id: 'lib-2', time: '09:30 - 10:45', title: '无限随机选择题生成器 3 组连刷（防记选项位置）', detail: '进「🎲 无限随机生成器」开启乱序，连续完成 3 组「20 题随机测试」，重点消灭整除取余、n=n++、数组、多态与 IO/JDBC。' },
      { id: 'lib-3', time: '10:45 - 11:00', title: '站起来喝水歇 15 分钟', detail: '离开屏幕放松眼睛，脑中过一遍 JDK→JRE→JVM、private/protected、readLine 空行 vs null。' },
      { id: 'lib-4', time: '11:00 - 12:15', title: '编程题零基础保底模板 + 简答四段模板', detail: '进「🧩 编程保底引导」把 4 套代码挖空模板刷到全绿（目标：15 分数组题拿 10～15 分，25 分大题写框架保拿 8～12 分），并默背简答 4 题。' },
      { id: 'lib-5', time: '12:15 - 13:00', title: '午饭 + 小憩充电', detail: '吃饱休息 20 分钟，下午保持专注。' },
      { id: 'lib-6', time: '13:00 - 14:00', title: '50 题纯客观保底卷 + 往年真题 3 道阅读', detail: '在模拟卷里做一套「🛡️ 50 题纯客观保底卷（35分钟）」，再进「🔥 往年真题演练」把 3 道程序阅读题走一遍变量表。' },
      { id: 'lib-7', time: '14:00 - 14:30', title: '清空错题本 + 速查卡收官', detail: '进「📕 智能错题本」把今天错题全部重刷清零，最后扫一遍「⚡ 考前速查卡」安心出馆！' }
    ]
  };

  // 4 Zero-to-Partial-Credit Guided Programming Templates (each has scoring breakdown + interactive cloze blanks + step hints)
  DATA.codingTemplates = [
    {
      id: 'TPL-1',
      badge: '15 分题 · 最易拿 8～15 分',
      title: '模板 1：数组条件求和 / 计数方法（4 行万能套路）',
      examMatch: '往年真题设1 `sumPositive`（15分） & review-a §26 `countAtMost`',
      goalScore: '背熟这 4 行，15 分题保底拿 10 分，写对条件直接拿满 15 分！',
      formula: [
        '第 1 步（+3 分）：一字不差把题目给的方法头抄下来，如 `public static int sumPositive(int[] values)`',
        '第 2 步（+2 分）：声明结果变量 `int sum = 0;`（求和叫 `sum`，计数叫 `count`，空数组直接返回 0）',
        '第 3 步（+7 分）：套增强 for 循环 `for (int v : values)` + 题目条件 `if (v > 0)` → 求和写 `sum += v;`、计数写 `count++;`',
        '第 4 步（+3 分）：循环外面写 `return sum;`（别忘了分号和大括号！）'
      ],
      scoringSteps: [
        { item: '方法签名正确（public static int ...）', pts: 3 },
        { item: '初始化 sum = 0（兼顾空数组返回 0）', pts: 2 },
        { item: '正确遍历整个数组 values', pts: 3 },
        { item: '准确判断条件（> 0 或 <= limit）并累加/计数', pts: 4 },
        { item: '正确 return 结果', pts: 3 }
      ],
      clozeIntro: '先完成下方真题 `sumPositive`（求数组中所有大于 0 的元素之和）的 5 处核心挖空，感受一下其实只需记住 5 个词：',
      clozeParts: [
        { text: 'public static ' },
        { blank: 0, width: 5, expected: ['int'], hint: '返回类型（整型）', pts: 3 },
        { text: ' sumPositive(int[] values) {\n    int sum = ' },
        { blank: 1, width: 4, expected: ['0'], hint: '累加器初始值', pts: 2 },
        { text: ';\n    for (int value : ' },
        { blank: 2, width: 8, expected: ['values'], hint: '要遍历的数组参数名', pts: 3 },
        { text: ') {\n        if (value ' },
        { blank: 3, width: 5, expected: ['> 0', '>0'], hint: '大于 0 条件（不含 0）', pts: 4 },
        { text: ') {\n            sum += value;\n        }\n    }\n    return ' },
        { blank: 4, width: 5, expected: ['sum'], hint: '返回累加结果变量名', pts: 3 },
        { text: ';\n}' }
      ],
      variation: {
        prompt: '【举一反三 · 1 分钟小练】如果考试改成 `public static int countAtMost(int[] readings, int limit)`（统计数组中【不超过上限 limit】的元素个数），哪 3 个地方要改？',
        steps: [
          '① 结果变量改叫 `int count = 0;`（其实叫 sum 也能运行，叫 count 更规范）',
          '② 条件从 `value > 0` 改成 `value <= limit`（“不超过”包含等于！）',
          '③ 累加从 `sum += value;` 改成 `count++;`（计数加 1，不是加元素值！）'
        ],
        code: 'public static int countAtMost(int[] readings, int limit) {\n    int count = 0;\n    for (int value : readings) {\n        if (value <= limit) {\n            count++;\n        }\n    }\n    return count;\n}'
      }
    },
    {
      id: 'TPL-2',
      badge: '25 分压轴题 · 写骨架稳混 10～16 分！',
      title: '模板 2：OOP 多态压轴大题“骨架混分神器”',
      examMatch: '缺页 25 分大题高概率考型 & review-a §27–29 `DeviceDemo`',
      goalScore: '哪怕最后 main 里的遍历忘写了，光把接口+抽象类+子类这 6 个关键词骨架写对，就能稳拿 12～16 分！',
      formula: [
        '第 1 块（+4 分）：定义接口 `interface 名称 { int 方法(); }`（记住：接口里方法没大括号，直接分号！）',
        '第 2 块（+6 分）：定义抽象父类 `abstract class 父类 implements 接口`，放 `private int 字段;` + 构造方法 `this.x = x;` + `public int getX()`',
        '第 3 块（+8 分）：写两个子类 `class 子类 extends 父类`，构造首行写 `super(x);`，重写方法必写 `public int 方法() { return 倍数 * getX(); }`',
        '第 4 块（+7 分）：在 `main` 中写 `Vector<父类> list = new Vector<>();`，用 `list.add(new 子类(...));` 加入对象，再用增强 `for` 循环 `total += item.方法();` 并打印！'
      ],
      scoringSteps: [
        { item: '定义 interface 及抽象方法签名', pts: 4 },
        { item: '定义 abstract class implements 接口 + private 字段 + 构造 + getter', pts: 6 },
        { item: '子类 extends 父类 + 构造首行 super(...) + public 重写方法', pts: 8 },
        { item: 'main 中使用 Vector<父类> 添加子类对象并多态遍历求和', pts: 7 }
      ],
      clozeIntro: '完成下方 `DeviceDemo`（25 分压轴原型）的 6 处核心关键字挖空，练 2 遍就能闭眼默出 15+ 分骨架：',
      clozeParts: [
        { text: 'import java.util.Vector;\n\n' },
        { blank: 0, width: 10, expected: ['interface'], hint: '定义接口关键字', pts: 4 },
        { text: ' Measured {\n    int usage();\n}\n\nabstract class Device ' },
        { blank: 1, width: 11, expected: ['implements'], hint: '类实现接口关键字', pts: 4 },
        { text: ' Measured {\n    ' },
        { blank: 2, width: 8, expected: ['private'], hint: '封装隐藏字段修饰符', pts: 3 },
        { text: ' int hours;\n    Device(int hours) { this.hours = hours; }\n    public int getHours() { return hours; }\n}\n\nclass Light ' },
        { blank: 3, width: 8, expected: ['extends'], hint: '子类继承父类关键字', pts: 4 },
        { text: ' Device {\n    Light(int hours) { ' },
        { blank: 4, width: 12, expected: ['super(hours)', 'super(hours);'], hint: '调用父类构造方法', pts: 5 },
        { text: '; }\n    ' },
        { blank: 5, width: 7, expected: ['public'], hint: '实现接口方法必须写的权限修饰符', pts: 5 },
        { text: ' int usage() { return 3 * getHours(); }\n}' }
      ],
      variation: {
        prompt: '【最后 7 分冲刺 · `main` 多态汇总 5 行背诵】记住 `Vector` 三件套：`new Vector<>()`、`add(...)`、`for (父类 x : list)`：',
        steps: [
          '① `Vector<Device> devices = new Vector<>();`（泛型的尖括号里填【父类名】！）',
          '② `devices.add(new Light(4));` 和 `devices.add(new Fan(2));`',
          '③ `int total = 0; for (Device d : devices) total += d.usage(); System.out.println(total);`'
        ],
        code: 'public class DeviceDemo {\n    public static void main(String[] args) {\n        Vector<Device> devices = new Vector<>();\n        devices.add(new Light(4));\n        devices.add(new Fan(2));\n        int total = 0;\n        for (Device d : devices) {\n            total += d.usage();\n        }\n        System.out.println(total); // 22\n    }\n}'
      }
    },
    {
      id: 'TPL-3',
      badge: '封装校验题 · 3 行拿 5～10 分',
      title: '模板 3：封装不变量与非法值拦截（`Account` / `Thermostat`）',
      examMatch: 'review-a §15 `Thermostat` & §36–37 余额非负拦截',
      goalScore: '只要题目出现“余额不能为负 / 温度必须在 16~30 之间”，直接套这 4 步，稳拿 80%+ 步骤分！',
      formula: [
        '第 1 步（+2 分）：字段声明 `private double balance;`（千万别写 public！）',
        '第 2 步（+3 分）：修改方法里【先判断后赋值】：`if (newBalance < 0) throw new IllegalArgumentException();`',
        '第 3 步（+2 分）：通过检查后再写 `this.balance = newBalance;`',
        '第 4 步（+3 分）：构造方法里直接复用 `setBalance(initialBalance);`，再补一个 `getBalance()`'
      ],
      scoringSteps: [
        { item: '字段使用 private 隐藏', pts: 2 },
        { item: '赋值前使用 if 检查非法条件', pts: 3 },
        { item: '非法时 throw new IllegalArgumentException()', pts: 3 },
        { item: '合法时再赋值，且构造方法同样校验', pts: 2 }
      ],
      clozeIntro: '完成下方余额非负封装类 `Account` 的 4 处核心挖空：',
      clozeParts: [
        { text: 'class Account {\n    ' },
        { blank: 0, width: 8, expected: ['private'], hint: '阻止外部直接改字段', pts: 2 },
        { text: ' double balance;\n    Account(double init) { setBalance(init); }\n    public void setBalance(double newBalance) {\n        if (newBalance ' },
        { blank: 1, width: 5, expected: ['< 0', '<0'], hint: '拦截负数条件', pts: 3 },
        { text: ') {\n            ' },
        { blank: 2, width: 6, expected: ['throw'], hint: '方法体内抛出异常关键字', pts: 3 },
        { text: ' new IllegalArgumentException();\n        }\n        ' },
        { blank: 3, width: 12, expected: ['this.balance', 'balance'], hint: '合法时才写入字段', pts: 2 },
        { text: ' = newBalance;\n    }\n    public double getBalance() { return balance; }\n}' }
      ],
      variation: {
        prompt: '【变式提示】如果题目要求温度在 `[16, 30]` 之间（`Thermostat`），非法条件只需把 `newBalance < 0` 改成什么？',
        steps: [
          '① 区间外用逻辑或 `||` 连接：`if (value < 16 || value > 30)`',
          '② 记住：一定是先 `if (...) throw ...`，通过了才写 `target = value;`！'
        ],
        code: 'public void setTarget(int value) {\n    if (value < 16 || value > 30) {\n        throw new IllegalArgumentException();\n    }\n    this.target = value;\n}'
      }
    },
    {
      id: 'TPL-4',
      badge: 'I/O 读写保底 · 4 行套路稳拿 5 分',
      title: '模板 4：文件逐行读取 + 自动关闭（`BufferedReader`）',
      examMatch: 'review-a §21 & §34–35 `cities.txt` 逐行读取',
      goalScore: '万一小设计题考读文件，记住 `try (BufferedReader ...)` 和 `while ((line = in.readLine()) != null)` 两行直接稳拿大半分数！',
      formula: [
        '第 1 步（+3 分）：用 `try (BufferedReader in = new BufferedReader(new FileReader("cities.txt")))` 自动关闭资源',
        '第 2 步（+4 分）：背熟经典读行循环 `String line; while ((line = in.readLine()) != null)`',
        '第 3 步（+3 分）：循环内处理每一行（如 `if (!line.isEmpty()) count++;` 或 `System.out.println(line);`）'
      ],
      scoringSteps: [
        { item: '使用 try-with-resources 打开流', pts: 3 },
        { item: '套用 BufferedReader(new FileReader(...))', pts: 3 },
        { item: 'while ((line = in.readLine()) != null) 判 EOF', pts: 4 }
      ],
      clozeIntro: '完成下方文本逐行读取模板的 4 处核心挖空：',
      clozeParts: [
        { text: 'try (BufferedReader in = new BufferedReader(\n        new ' },
        { blank: 0, width: 11, expected: ['FileReader'], hint: '按字符读文件的类', pts: 3 },
        { text: '("cities.txt"))) {\n    String line;\n    while ((line = in.' },
        { blank: 1, width: 11, expected: ['readLine()', 'readLine'], hint: '读取一行的方法名', pts: 3 },
        { text: ') != ' },
        { blank: 2, width: 5, expected: ['null'], hint: '到达文件末尾返回值', pts: 2 },
        { text: ') {\n        if (!line.' },
        { blank: 3, width: 10, expected: ['isEmpty()', 'isEmpty'], hint: '判断是否为空行的方法', pts: 2 },
        { text: ') System.out.println(line);\n    }\n}' }
      ],
      variation: {
        prompt: '【防坑再提醒】空行和文件结尾分别返回什么？',
        steps: [
          '① 空行 → 返回空字符串 `""`（此时 `line != null` 循环继续，`line.isEmpty()` 为 `true`）',
          '② 文件末尾（EOF） → 返回 `null`（循环自然终止，资源在退出 `try` 时自动关闭）'
        ],
        code: 'try (BufferedReader in = new BufferedReader(new FileReader("cities.txt"))) {\n    String line;\n    while ((line = in.readLine()) != null) {\n        System.out.println(line);\n    }\n}'
      }
    }
  ];
})();
