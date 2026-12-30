(function () {
  const qs = [
    // ==================== L04 拓展强化 (+15 题：7单选 + 3填空 + 1判断 + 2阅读 + 2分级设计) ====================
    {
      id: 'L04-EX-01', chapter: 'L04', type: 'single', difficulty: 1,
      source: '第4讲 §2.2 · 强化拓展',
      prompt: '关于 `static` 静态初始化块 `static { ... }` 的执行时机和次数，下列说法【正确】的是？',
      options: [
        '每执行一次 `new 类名()` 就会重新执行一次静态初始化块',
        '在类首次加载时自动执行且仅执行一次，早于构造方法执行',
        '必须通过 `类名.static()` 手动调用才会执行',
        '只在程序退出前执行一次'
      ],
      answer: 1,
      explanation: '静态初始化块随类加载执行，整个运行周期只执行一次，且优先于任何构造方法执行。'
    },
    {
      id: 'L04-EX-02', chapter: 'L04', type: 'single', difficulty: 2,
      source: '第4讲 §2.4 · 强化拓展',
      prompt: '阅读下列代码，哪一行会触发编译错误？',
      code: 'class Config {\n    final int maxUsers = 100;       // 行 1\n    final int[] ports = {80, 443};  // 行 2\n    void test() {\n        ports[0] = 8080;            // 行 3\n        maxUsers = 200;             // 行 4\n    }\n}',
      options: ['行 1', '行 2', '行 3', '行 4'],
      answer: 3,
      explanation: '`final` 引用 `ports` 禁止重新指向新数组，但修改其数组内部元素 `ports[0] = 8080` 合法；行 4 试图修改已初始化的 `final` 基本变量 `maxUsers`，必然编译报错。'
    },
    {
      id: 'L04-EX-03', chapter: 'L04', type: 'single', difficulty: 2,
      source: '第4讲 §4.2 · 强化拓展',
      prompt: '类 `Base` 在 `package p1;` 中声明为 `public class Base`，其成员 `protected int code = 7;`。在另一个包 `package p2;` 中，哪一个类【不能】访问 `code`？',
      options: [
        'p2 中继承了 Base 的子类 Sub（在 Sub 内部访问继承来的 code）',
        'p1 中与 Base 同包但没有继承关系的类 Helper',
        'p2 中与 Base 既不同包又没有继承关系的普通类 Outsider',
        'Base 自身内部的方法'
      ],
      answer: 2,
      explanation: '`protected` 仅对同包类及子类开放；跨包非子类（`Outsider`）无法访问 `protected` 成员。'
    },
    {
      id: 'L04-EX-04', chapter: 'L04', type: 'single', difficulty: 2,
      source: '第4讲 §4.3.5–4.3.11 · 强化拓展',
      prompt: '下列关于 `abstract` 类的说法，哪一项是【正确】的？',
      options: [
        '抽象类必须至少包含一个抽象方法，否则编译报错',
        '抽象类不能定义构造方法',
        '抽象类可以没有任何抽象方法，也可以包含普通字段、普通方法和构造方法，只是不能直接 new',
        '抽象类中的字段必须全部声明为 static final'
      ],
      answer: 2,
      explanation: '抽象类可以 0 个或多个抽象方法，可以有普通成员和供子类 `super(...)` 调用的构造方法，核心限制是不能直接 `new 抽象类()`。'
    },
    {
      id: 'L04-EX-05', chapter: 'L04', type: 'single', difficulty: 1,
      source: '第4讲 §2.2 & §4.3.13 · 强化拓展',
      prompt: '在 `static` 静态方法内部，下面哪项操作是【合法】的？',
      options: [
        '直接使用 `this.name` 访问实例字段',
        '直接调用同一类中的另一个 `static` 静态方法或读写 `static` 静态变量',
        '直接使用 `super.toString()`',
        '不创建对象直接调用非静态实例方法'
      ],
      answer: 1,
      explanation: '静态方法不绑定具体实例，因此禁止使用 `this`、`super` 或直接访问非静态成员，但可以直接访问本类的其他 `static` 成员。'
    },
    {
      id: 'L04-EX-06', chapter: 'L04', type: 'single', difficulty: 2,
      source: '第4讲 §3.4 · 强化拓展',
      prompt: '子类 `Sub` 继承了父类 `Parent`。若 `Parent` 中某方法声明为 `public final void lock()`，那么在 `Sub` 中写 `@Override public void lock() {}` 会？',
      options: [
        '成功覆盖父类方法',
        '编译报错：overridden method is final（final 方法禁止子类重写）',
        '编译通过，但运行时永远只调用父类版本',
        '构成方法重载'
      ],
      answer: 1,
      explanation: '`final` 方法可以被子类继承调用，但绝对不允许被子类覆盖（重写）。'
    },
    {
      id: 'L04-EX-07', chapter: 'L04', type: 'single', difficulty: 2,
      source: '第4讲 §4.3 · 强化拓展',
      prompt: '如果一个类 `class Util` 没有写任何访问修饰符（包级默认类），而它的 `main` 方法写了 `public static void main(String[] args)`，则：',
      options: [
        '在同一包内可以访问 `Util` 及其 `public` 成员，但在其他包中无法导入或访问 `Util`',
        '其他包可以通过 `import` 正常访问 `Util.main`',
        '编译直接报错，默认类内部不允许出现 `public` 方法',
        '只有加了 `final` 才能编译'
      ],
      answer: 0,
      explanation: '类的可见性是成员对外可见的前提：包外看不到默认类 `Util`，其内部成员即使标为 `public` 也无法从包外直接访问。'
    },
    {
      id: 'L04-EX-08', chapter: 'L04', type: 'judge', difficulty: 1,
      source: '第4讲 §2.2 · 强化拓展',
      prompt: '判断正误：在 Java 中，一个 `final` 实例成员变量如果在声明处没有赋初值，则必须在类的每一个构造方法中都为其赋值一次，否则编译报错。',
      options: ['正确', '错误'],
      answer: 0,
      explanation: '正确。空白 `final` 实例字段必须在对象构造结束前（声明处或每个构造方法内）确定赋值且仅赋值一次。'
    },
    {
      id: 'L04-EX-09', chapter: 'L04', type: 'fill', difficulty: 1,
      source: '第4讲 §4.2 · 强化拓展',
      prompt: '【强化填空】在四种访问权限修饰符中，既允许同一包内所有类访问、又允许不同包中的子类访问的关键字是 ______。',
      expected: ['protected'],
      displayAnswer: 'protected',
      placeholder: '请输入你的答案',
      explanation: '`protected` 权限 = 同包所有类 + 任意包中的子类。'
    },
    {
      id: 'L04-EX-10', chapter: 'L04', type: 'fill', difficulty: 1,
      source: '第4讲 §2.5 · 强化拓展',
      prompt: '【强化填空】用于提示某成员变量可能被多个线程异步修改、保证可见性的“易失域”修饰关键字是 ______。',
      expected: ['volatile'],
      displayAnswer: 'volatile',
      placeholder: '请输入你的答案',
      explanation: '第 4 讲 §2.5 定义：`volatile` 修饰易失域，防止线程缓存过时副本。'
    },
    {
      id: 'L04-EX-11', chapter: 'L04', type: 'fill', difficulty: 1,
      source: '第4讲 §3.4 · 强化拓展',
      prompt: '【强化填空】Java 中用于声明由 C/C++ 等本地语言实现、在 Java 中无方法体的方法修饰关键字是 ______。',
      expected: ['native'],
      displayAnswer: 'native',
      placeholder: '请输入你的答案',
      explanation: '`native` 声明本地方法（无方法体，以分号结尾），且不能与 `abstract` 同用。'
    },
    {
      id: 'L04-EX-12', chapter: 'L04', type: 'code_output', difficulty: 2,
      source: '第4讲 §2.2–2.3 · 强化拓展',
      prompt: '阅读下列结合 `static` 与实例字段的代码，写出输出的两个数字（用 `,` 分隔）：',
      code: 'class Node {\n    static int shared = 0;\n    int own = 0;\n    Node() {\n        shared += 2;\n        own += 2;\n    }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Node n1 = new Node();\n        Node n2 = new Node();\n        Node n3 = new Node();\n        System.out.println(n1.shared + "," + n3.own);\n    }\n}',
      expected: ['6,2', '6, 2'],
      displayAnswer: '6,2',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '创建 3 个 `Node` 对象，`static` 字段 `shared` 共享累加 3 次：0 → 2 → 4 → 6。',
        '实例字段 `own` 每个对象各有一份，`n3.own` 仅在 `n3` 构造时加一次为 `2`。',
        '输出 `6,2`。'
      ],
      explanation: '核心对比：`static` 字段全类共享，实例字段按对象独立分配。'
    },
    {
      id: 'L04-EX-13', chapter: 'L04', type: 'code_output', difficulty: 2,
      source: '第4讲 §2.3 · 强化拓展',
      prompt: '阅读下面含静态代码块与构造方法的代码，按执行顺序写出输出的 3 个标识（用 `/` 或换行分隔）：',
      code: 'class Boot {\n    static { System.out.println("S"); }\n    Boot() { System.out.println("C"); }\n}\npublic class Main {\n    public static void main(String[] args) {\n        new Boot();\n        new Boot();\n    }\n}',
      expected: ['S\nC\nC', 'S / C / C', 'S/C/C'],
      displayAnswer: 'S\nC\nC',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '第一次 `new Boot()` 触发类加载，先执行静态块打印 `S`，再执行构造打印 `C`。',
        '第二次 `new Boot()` 类已加载完毕，不再执行静态块，仅执行构造打印 `C`。'
      ],
      explanation: '静态初始化块只执行一次，构造方法每次 `new` 都会执行。'
    },
    {
      id: 'L04-EX-14', chapter: 'L04', type: 'design', difficulty: 1,
      points: 15,
      source: '第4讲 §2.2 & §2.4 · 主观编程（基础保底 15 分）',
      prompt: '【基础编程 · 15分】编写门票类 `Ticket`：\n1. 使用私有静态变量 `private static int totalIssued = 0;` 统计全系统累计发出的门票数；\n2. 使用私有不可变字段 `private final int id;` 保存每张门票的唯一编号；\n3. 无参构造方法 `public Ticket()` 每次调用将 `totalIssued` 加 1 并赋给当前门票的 `id`（第 1 张 id 为 1，第 2 张为 2）；\n4. 提供 `public int getId()` 与静态方法 `public static int getTotalIssued()`。',
      starterCode: 'class Ticket {\n    // 1. 声明 static 计数器与 final 实例编号\n\n    // 2. 无参构造方法递增并赋值\n\n    // 3. getId() 与 static getTotalIssued()\n}',
      checklist: [
        '静态计数器声明为 `private static int totalIssued = 0;`',
        '实例编号声明为 `private final int id;`',
        '构造方法内 `totalIssued++; this.id = totalIssued;`（或 `this.id = ++totalIssued;`）',
        '提供 `public int getId()` 和 `public static int getTotalIssued()`'
      ],
      referenceCode: 'class Ticket {\n    private static int totalIssued = 0;\n    private final int id;\n\n    public Ticket() {\n        this.id = ++totalIssued;\n    }\n\n    public int getId() {\n        return id;\n    }\n\n    public static int getTotalIssued() {\n        return totalIssued;\n    }\n}',
      explanation: '非常典型的 `static` + `final` 结合题：类共享自增编号，单对象持不可变 `id`。'
    },
    {
      id: 'L04-EX-15', chapter: 'L04', type: 'design', difficulty: 3,
      points: 20,
      source: '第4讲 §1.1–1.2 & §4.2 · 主观编程（综合进阶 20 分）',
      prompt: '【进阶编程 · 20分】设计抽象折扣规则体系：\n1. 抽象类 `abstract class DiscountRule`：\n   - 公共静态常量 `public static final double MIN_PRICE = 0.01;`；\n   - 受保护不可变字段 `protected final String name;`；\n   - 构造方法 `public DiscountRule(String name)`：若 `name == null || name.isEmpty()` 抛 `IllegalArgumentException`；\n   - 抽象方法 `public abstract double apply(double price);`；\n   - 禁止子类重写的模板方法 `public final double safeApply(double price)`：调用 `apply(price)`，若结果小于 `MIN_PRICE` 则返回 `MIN_PRICE`，否则返回折后价；\n2. 具体子类 `class PercentRule extends DiscountRule`：新增 `private final double rate;`（折扣率如 `0.2` 表示打 8 折，若 `rate < 0 || rate >= 1` 抛 `IllegalArgumentException`），实现 `public double apply(double price)` 返回 `price * (1.0 - rate)`。',
      starterCode: 'abstract class DiscountRule {\n    public static final double MIN_PRICE = 0.01;\n    protected final String name;\n\n    public DiscountRule(String name) {\n        // 校验非空并赋值\n    }\n\n    public abstract double apply(double price);\n\n    public final double safeApply(double price) {\n        // 调用 apply(price) 并保底不低于 MIN_PRICE\n    }\n}\n\nclass PercentRule extends DiscountRule {\n    private final double rate;\n\n    public PercentRule(String name, double rate) {\n        super(name);\n        // 校验 rate 合法范围 [0, 1) 并赋值\n    }\n\n    @Override\n    public double apply(double price) {\n        // 返回折后价\n    }\n}',
      checklist: [
        '`DiscountRule` 为 `abstract class`，含 `public static final double MIN_PRICE = 0.01` 与 `protected final String name`',
        '父类构造拦截 `name == null || name.isEmpty()` 抛 `IllegalArgumentException`',
        '声明 `public abstract double apply(double price);` 与 `public final double safeApply(double price)`（返回 `Math.max(MIN_PRICE, apply(price))`）',
        '`PercentRule extends DiscountRule`，首行调用 `super(name)`，校验 `rate < 0 || rate >= 1`',
        '重写 `public double apply(double price)` 返回 `price * (1.0 - rate)`'
      ],
      referenceCode: 'abstract class DiscountRule {\n    public static final double MIN_PRICE = 0.01;\n    protected final String name;\n\n    public DiscountRule(String name) {\n        if (name == null || name.isEmpty()) {\n            throw new IllegalArgumentException("规则名称不能为空");\n        }\n        this.name = name;\n    }\n\n    public abstract double apply(double price);\n\n    public final double safeApply(double price) {\n        double res = apply(price);\n        return res < MIN_PRICE ? MIN_PRICE : res;\n    }\n}\n\nclass PercentRule extends DiscountRule {\n    private final double rate;\n\n    public PercentRule(String name, double rate) {\n        super(name);\n        if (rate < 0 || rate >= 1) {\n            throw new IllegalArgumentException("折扣率必须在 [0, 1) 内");\n        }\n        this.rate = rate;\n    }\n\n    @Override\n    public double apply(double price) {\n        return price * (1.0 - rate);\n    }\n}',
      explanation: '一题融会 `abstract`、`final` 方法（模板方法模式）、`static final` 常量、`protected` 和参数校验五大考点！'
    },

    // ==================== L05 拓展强化 (+15 题：7单选 + 3填空 + 1判断 + 2阅读 + 2分级设计) ====================
    {
      id: 'L05-EX-01', chapter: 'L05', type: 'single', difficulty: 1,
      source: '第5讲 §1 · 强化拓展',
      prompt: '如果父类 `A` 和子类 `B extends A` 都定义了非私有实例变量 `int value`（`A` 中为 10，`B` 中为 20）。在子类 `B` 的实例方法中写 `value` 与 `super.value` 分别访问的是？',
      options: [
        '均为 20',
        '均为 10',
        'value 访问子类自己的 20，super.value 访问被隐藏的父类字段 10',
        '编译报错，子类不能声明与父类同名的成员变量'
      ],
      answer: 2,
      explanation: '子类同名字段会隐藏父类字段（Field Hiding），在子类内部用 `value`/`this.value` 访问子类字段，用 `super.value` 访问父类字段。'
    },
    {
      id: 'L05-EX-02', chapter: 'L05', type: 'single', difficulty: 1,
      source: '第5讲 §2 & §3.2 · 强化拓展',
      prompt: '子类 `Dog` 重写了父类 `Animal` 的 `move()` 方法，若在 `Dog.move()` 中不小心写成了 `move();` 而不是 `super.move();`，运行时会发生什么？',
      options: [
        '自动调用父类的 move()',
        '无限递归调用 Dog 自己的 move()，最终抛出 StackOverflowError',
        '编译报错：找不到 move()',
        '什么也不执行直接返回'
      ],
      answer: 1,
      explanation: '省略 `super.` 等同于 `this.move()`，会反复调用自身导致栈溢出；复用父类被重写方法必须显式写 `super.move()`。'
    },
    {
      id: 'L05-EX-03', chapter: 'L05', type: 'single', difficulty: 2,
      source: '第5讲 §3.1–3.2 · 强化拓展',
      prompt: '在一个子类构造方法中，关于 `this(...)` 与 `super(...)` 能否同时出现，下列说法【正确】的是？',
      options: [
        '可以同时出现，先写 this(...) 再写 super(...)',
        '可以同时出现，先写 super(...) 再写 this(...)',
        '不能同时出现在同一个构造方法中，因为两者都要求必须是构造方法体的第一条语句',
        '两者都可以写在构造方法的最后一行'
      ],
      answer: 2,
      explanation: '`this(...)` 和 `super(...)` 都必须独占构造方法第一行，因此二选一不能共存。'
    },
    {
      id: 'L05-EX-04', chapter: 'L05', type: 'single', difficulty: 1,
      source: '第5讲 §1 · 强化拓展',
      prompt: 'Java 中如果一个类声明为 `class Student { ... }` 而没有写 `extends` 子句，它默认直接继承哪一个类？',
      options: ['java.lang.System', 'java.lang.Class', 'java.lang.Object', '没有任何父类'],
      answer: 2,
      explanation: '除 `Object` 本身外，所有未显式声明父类的 Java 类都默认直接继承 `java.lang.Object`。'
    },
    {
      id: 'L05-EX-05', chapter: 'L05', type: 'single', difficulty: 2,
      source: '第5讲 §1–2 · 强化拓展',
      prompt: '关于子类对父类构造方法的继承，下列描述【正确】的是？',
      options: [
        '子类会自动继承父类所有的构造方法，可以直接用父类名创建子类',
        '子类【不能】继承父类的构造方法，但可以通过 `super(...)` 调用父类构造方法完成父类部分初始化',
        '只有无参构造方法会被子类继承',
        '子类构造方法禁止调用任何父类构造方法'
      ],
      answer: 1,
      explanation: '构造方法不能被继承（因为构造名必须与各自类名相同），子类只能通过 `super(...)` 调用父类构造方法。'
    },
    {
      id: 'L05-EX-06', chapter: 'L05', type: 'single', difficulty: 2,
      source: '第5讲 §3.1 · 强化拓展',
      prompt: '在类的实例方法中，下列哪一项【不是】`this` 关键字的合法用法？',
      options: [
        '区分同名成员变量与局部形参：this.name = name;',
        '把当前对象作为返回值实现链式调用：return this;',
        '在构造方法首行调用本类另一个构造方法：this(0);',
        '把 `this` 重新赋值为另一个新对象：this = new Student();'
      ],
      answer: 3,
      explanation: '`this` 是隐式常量引用，指向当前对象，不能对 `this` 本身重新赋值。'
    },
    {
      id: 'L05-EX-07', chapter: 'L05', type: 'single', difficulty: 2,
      source: '第5讲 §1 & 第6讲 §2 · 强化拓展',
      prompt: '已知继承链为 `GrandParent ← Parent ← Child`，下列关于单继承与多层继承的说法正确的是？',
      options: [
        'Java 禁止三层及以上的继承链',
        'Java 支持单继承形成的多层继承树，Child 间接继承 GrandParent 的非私有成员',
        'Child 可以写 `super.super.method()` 直接跳过 Parent 调用 GrandParent 的方法',
        'Parent 一旦被 Child 继承，Parent 就不能再继承 GrandParent'
      ],
      answer: 1,
      explanation: 'Java 不支持多父类继承，但支持任意深度的单继承链；且语法上不允许 `super.super.`。'
    },
    {
      id: 'L05-EX-08', chapter: 'L05', type: 'judge', difficulty: 1,
      source: '第5讲 §3.2 · 强化拓展',
      prompt: '判断正误：只要子类定义了父类所没有的新方法或新字段，子类对象就同时具备父类继承来的非私有成员以及子类新增的成员。',
      options: ['正确', '错误'],
      answer: 0,
      explanation: '正确。继承的核心价值正是代码复用与功能扩展。'
    },
    {
      id: 'L05-EX-09', chapter: 'L05', type: 'fill', difficulty: 1,
      source: '第5讲 §3.2 · 强化拓展',
      prompt: '【强化填空】在子类覆盖了父类的 `getInfo()` 方法后，若想在子类内部调用父类原本的 `getInfo()`，应写为 `______.getInfo()`。',
      expected: ['super'],
      displayAnswer: 'super',
      placeholder: '请输入你的答案',
      explanation: '`super.方法名()` 用于在子类中调用父类被覆盖的方法。'
    },
    {
      id: 'L05-EX-10', chapter: 'L05', type: 'fill', difficulty: 1,
      source: '第5讲 §1 · 强化拓展',
      prompt: '【强化填空】Java 的类继承机制只支持单继承，若某类省略 `extends`，其默认继承的根父类类名是 ______。',
      expected: ['Object', 'java.lang.Object'],
      displayAnswer: 'Object',
      placeholder: '请输入你的答案',
      explanation: '`java.lang.Object` 是所有 Java 类的根父类。'
    },
    {
      id: 'L05-EX-11', chapter: 'L05', type: 'fill', difficulty: 1,
      source: '第5讲 §3.1 · 强化拓展',
      prompt: '【强化填空】在一个类的无参构造方法中，若要调用本类带一个整型参数的重载构造方法并传入 `10`，首行应写语句 `______(10);`。',
      expected: ['this'],
      displayAnswer: 'this',
      placeholder: '请输入你的答案',
      explanation: '调用本类重载构造使用 `this(...)`，调用父类构造使用 `super(...)`。'
    },
    {
      id: 'L05-EX-12', chapter: 'L05', type: 'code_output', difficulty: 2,
      source: '第5讲 §1 & §3.2 · 强化拓展',
      prompt: '阅读下列演示“域的隐藏”与 `super` 访问的代码，写出输出结果：',
      code: 'class Base {\n    int num = 10;\n}\nclass Child extends Base {\n    int num = 30;\n    int sumBoth() {\n        return this.num + super.num;\n    }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Child c = new Child();\n        System.out.println(c.sumBoth());\n    }\n}',
      expected: ['40'],
      displayAnswer: '40',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '`this.num` 读取子类字段 `30`。',
        '`super.num` 读取被隐藏的父类字段 `10`。',
        '`30 + 10 = 40`。'
      ],
      explanation: '子类定义同名字段不会覆盖父类字段内存，而是隐藏它，两者可通过 `this.` 与 `super.` 分别读取。'
    },
    {
      id: 'L05-EX-13', chapter: 'L05', type: 'code_output', difficulty: 2,
      source: '第5讲 §2 & 第6讲 §7 · 强化拓展',
      prompt: '阅读下列继承构造链代码，按顺序写出三行输出（用 `/` 或换行分隔）：',
      code: 'class A {\n    A(int x) { System.out.println("A:" + x); }\n}\nclass B extends A {\n    B(int x) {\n        super(x * 2);\n        System.out.println("B:" + x);\n    }\n}\nclass C extends B {\n    C() {\n        super(3);\n        System.out.println("C");\n    }\n}\npublic class Main {\n    public static void main(String[] args) {\n        new C();\n    }\n}',
      expected: ['A:6\nB:3\nC', 'A:6 / B:3 / C', 'A:6/B:3/C'],
      displayAnswer: 'A:6\nB:3\nC',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '`new C()` 先调用 `super(3)` 进入 `B(3)`。',
        '`B(3)` 先调用 `super(6)` 进入 `A(6)`，输出 `A:6`。',
        '返回 `B(3)` 输出 `B:3`，最后返回 `C()` 输出 `C`。'
      ],
      explanation: '构造链严格遵循“由顶层父类向下逐层执行”的顺序：A → B → C。'
    },
    {
      id: 'L05-EX-14', chapter: 'L05', type: 'design', difficulty: 1,
      points: 15,
      source: '第5讲 §1–3 · 主观编程（基础保底 15 分）',
      prompt: '【基础编程 · 15分】编写员工与经理的继承类：\n1. 父类 `class Employee`：含 `private String name;`、`protected double baseSalary;`，构造方法 `public Employee(String name, double baseSalary)`，`public String getName()`，以及 `public double calcPay()` 返回 `baseSalary`；\n2. 子类 `class Manager extends Employee`：新增 `private double bonus;`，构造方法 `public Manager(String name, double baseSalary, double bonus)`（首行调用 `super(name, baseSalary)`），重写 `public double calcPay()` 返回 `super.calcPay() + bonus`。',
      starterCode: 'class Employee {\n    private String name;\n    protected double baseSalary;\n\n    public Employee(String name, double baseSalary) {\n        // 初始化字段\n    }\n\n    public String getName() { return name; }\n\n    public double calcPay() {\n        return baseSalary;\n    }\n}\n\nclass Manager extends Employee {\n    private double bonus;\n\n    public Manager(String name, double baseSalary, double bonus) {\n        // 调用 super 并初始化 bonus\n    }\n\n    @Override\n    public double calcPay() {\n        // 使用 super.calcPay() + bonus\n    }\n}',
      checklist: [
        '`Employee` 含 `name`、`baseSalary`、构造方法、`getName()` 和 `calcPay()`',
        '`Manager extends Employee` 新增 `private double bonus`',
        '`Manager` 构造方法首行调用 `super(name, baseSalary);`',
        '`Manager.calcPay()` 通过 `super.calcPay() + bonus` 复用父类计算'
      ],
      referenceCode: 'class Employee {\n    private String name;\n    protected double baseSalary;\n\n    public Employee(String name, double baseSalary) {\n        this.name = name;\n        this.baseSalary = baseSalary;\n    }\n\n    public String getName() {\n        return name;\n    }\n\n    public double calcPay() {\n        return baseSalary;\n    }\n}\n\nclass Manager extends Employee {\n    private double bonus;\n\n    public Manager(String name, double baseSalary, double bonus) {\n        super(name, baseSalary);\n        this.bonus = bonus;\n    }\n\n    @Override\n    public double calcPay() {\n        return super.calcPay() + bonus;\n    }\n}',
      explanation: '标准单继承 + `super(...)` 构造链 + `super.method()` 复用的入门模板，非常容易拿满步骤分！'
    },
    {
      id: 'L05-EX-15', chapter: 'L05', type: 'design', difficulty: 3,
      points: 20,
      source: '第5讲 §2–3 & 第3讲封装 · 主观编程（综合进阶 20 分）',
      prompt: '【进阶编程 · 20分】设计图书与电子书继承体系：\n1. 父类 `class Book`：\n   - 私有字段 `private String title;` 与 `private double price;`；\n   - 构造方法 `public Book(String title, double price)`（若 `price < 0` 抛 `IllegalArgumentException`）；\n   - `public String getTitle()`、`public double getPrice()`；\n   - `public String summary()` 返回 `title + ":" + price`；\n2. 子类 `class EBook extends Book`：\n   - 新增 `private double fileSizeMB;`；\n   - 构造方法 `public EBook(String title, double price, double fileSizeMB)`（调用 `super(title, price)`，若 `fileSizeMB <= 0` 抛 `IllegalArgumentException`）；\n   - 重写 `public String summary()`，复用 `super.summary()` 并拼出 `super.summary() + "(" + fileSizeMB + "MB)"`；\n   - 新增方法 `public double discountedPrice(double rate)`：若 `rate < 0 || rate >= 1` 抛 `IllegalArgumentException`，否则通过 `getPrice()` 返回 `getPrice() * (1.0 - rate)`。',
      starterCode: 'class Book {\n    private String title;\n    private double price;\n\n    public Book(String title, double price) {\n        // 校验 price < 0 并赋值\n    }\n\n    public String getTitle() { return title; }\n    public double getPrice() { return price; }\n\n    public String summary() {\n        return title + ":" + price;\n    }\n}\n\nclass EBook extends Book {\n    private double fileSizeMB;\n\n    public EBook(String title, double price, double fileSizeMB) {\n        super(title, price);\n        // 校验 fileSizeMB <= 0 并赋值\n    }\n\n    @Override\n    public String summary() {\n        // 复用 super.summary()\n    }\n\n    public double discountedPrice(double rate) {\n        // 校验 rate 合法范围 [0, 1) 并返回折后价\n    }\n}',
      checklist: [
        '`Book` 私有字段 `title`/`price`，构造拦截 `price < 0` 抛 `IllegalArgumentException`',
        '`Book.summary()` 返回 `title + ":" + price`',
        '`EBook extends Book`，构造首行 `super(title, price)` 且拦截 `fileSizeMB <= 0`',
        '`EBook.summary()` 复用 `super.summary() + "(" + fileSizeMB + "MB)"`',
        '`discountedPrice(double rate)` 拦截 `rate < 0 || rate >= 1` 并用 `getPrice()`（而非直接访问父类私有字段）计算折后价'
      ],
      referenceCode: 'class Book {\n    private String title;\n    private double price;\n\n    public Book(String title, double price) {\n        if (price < 0) {\n            throw new IllegalArgumentException("价格不能为负数");\n        }\n        this.title = title;\n        this.price = price;\n    }\n\n    public String getTitle() {\n        return title;\n    }\n\n    public double getPrice() {\n        return price;\n    }\n\n    public String summary() {\n        return title + ":" + price;\n    }\n}\n\nclass EBook extends Book {\n    private double fileSizeMB;\n\n    public EBook(String title, double price, double fileSizeMB) {\n        super(title, price);\n        if (fileSizeMB <= 0) {\n            throw new IllegalArgumentException("文件大小必须大于 0");\n        }\n        this.fileSizeMB = fileSizeMB;\n    }\n\n    @Override\n    public String summary() {\n        return super.summary() + "(" + fileSizeMB + "MB)";\n    }\n\n    public double discountedPrice(double rate) {\n        if (rate < 0 || rate >= 1) {\n            throw new IllegalArgumentException("折扣率非法");\n        }\n        return getPrice() * (1.0 - rate);\n    }\n}',
      explanation: '这道进阶题重点检验：父类 `price` 为 `private` 时，子类必须通过 `getPrice()` 读取，同时兼顾 `super(...)` 与 `super.summary()` 复用！'
    },

    // ==================== L06 拓展强化 (+15 题：7单选 + 3填空 + 1判断 + 2阅读 + 2分级设计) ====================
    {
      id: 'L06-EX-01', chapter: 'L06', type: 'single', difficulty: 2,
      source: '第6讲 §3.1 & §4.1 · 强化拓展',
      prompt: '关于方法重写（Override）与方法重载（Overload），下列对比中哪一项是【错误】的？',
      options: [
        '重载发生在同一个类（或父子类扩展不同参数）中，要求方法名相同、参数列表不同',
        '重写发生在父子类之间，要求方法名、参数列表完全相同',
        '子类重写父类方法时，可以把父类的 `protected` 方法放宽为 `public`',
        '子类可以重写父类中用 `private` 或 `final` 修饰的方法'
      ],
      answer: 3,
      explanation: '`private` 方法对子类不可见无法重写，`final` 方法明确禁止重写；而重写时允许扩大访问权限（如 `protected` → `public`）。'
    },
    {
      id: 'L06-EX-02', chapter: 'L06', type: 'single', difficulty: 2,
      source: '第6讲 §5.1 · 强化拓展',
      prompt: '已知 `Dog extends Animal`，`Cat extends Animal`。阅读下列四条语句，哪一条会在【运行时】抛出 `ClassCastException`？',
      code: 'Animal a1 = new Dog();          // 语句 1\nDog d1 = (Dog) a1;              // 语句 2\nAnimal a2 = new Cat();          // 语句 3\nDog d2 = (Dog) a2;              // 语句 4',
      options: ['语句 1', '语句 2', '语句 3', '语句 4'],
      answer: 3,
      explanation: '语句 1、3 是安全的向上转型；语句 2 中 `a1` 实际对象是 `Dog` 强转成功；语句 4 把实际对象为 `Cat` 的 `a2` 强转为 `Dog`，运行时抛出 `ClassCastException`。'
    },
    {
      id: 'L06-EX-03', chapter: 'L06', type: 'single', difficulty: 2,
      source: '第6讲 §11.2 · 强化拓展',
      prompt: '在 Java 接口中写 `int MAX = 10; void run();`，编译器会自动为字段和方法补齐哪些隐式修饰符？',
      options: [
        '字段默认 private；方法默认 protected',
        '字段默认 public static final；抽象方法默认 public abstract',
        '字段默认 static；方法默认 private final',
        '不补任何修饰符，均为包级默认权限'
      ],
      answer: 1,
      explanation: '接口常量天然是 `public static final`，接口抽象方法天然是 `public abstract`，因此实现类重写接口方法时必须显式写 `public`。'
    },
    {
      id: 'L06-EX-04', chapter: 'L06', type: 'single', difficulty: 2,
      source: '第6讲 §11 · 强化拓展',
      prompt: '一个普通类 `SmartLamp` 需要同时继承抽象类 `Device` 并实现两个接口 `Measured` 和 `Switchable`，正确的类声明语法是？',
      options: [
        'class SmartLamp implements Measured, Switchable extends Device',
        'class SmartLamp extends Device implements Measured, Switchable',
        'class SmartLamp extends Device, Measured, Switchable',
        'class SmartLamp implements Device extends Measured, Switchable'
      ],
      answer: 1,
      explanation: 'Java 语法规定 `extends 父类` 必须写在 `implements 接口1, 接口2` 之前。'
    },
    {
      id: 'L06-EX-05', chapter: 'L06', type: 'single', difficulty: 2,
      source: '第6讲 §11.3 · 强化拓展',
      prompt: '如果一个类 `class HalfDevice implements Measured` 只实现了接口 `Measured` 中的部分抽象方法（还有抽象方法未实现），怎样才能通过编译？',
      options: [
        '无需任何修改，未实现的方法自动返回 0',
        '必须把 `HalfDevice` 也声明为 `abstract class`',
        '给 `HalfDevice` 加上 `final` 修饰符即可',
        '只要在 main 中不调用未实现的方法就能编译'
      ],
      answer: 1,
      explanation: '未实现接口全部抽象方法的类本身仍包含抽象方法，因此必须声明为 `abstract class` 交给其具体子类完成实现。'
    },
    {
      id: 'L06-EX-06', chapter: 'L06', type: 'single', difficulty: 1,
      source: '第6讲 §5.3 · 强化拓展',
      prompt: '若 `Animal a = null;`，表达式 `a instanceof Animal` 的计算结果是？',
      options: ['true', 'false', '编译报错', '运行时抛出 NullPointerException'],
      answer: 1,
      explanation: 'Java 规范明确定义：`null instanceof 任意类型` 恒返回 `false`，不会抛出 `NullPointerException`。'
    },
    {
      id: 'L06-EX-07', chapter: 'L06', type: 'single', difficulty: 2,
      source: '第6讲 §12 · 强化拓展',
      prompt: '关于 `java.lang` 包（包含 `String`、`System`、`Object`、`Math`、`Integer` 等核心类），下列说法正确的是？',
      options: [
        '使用 `String` 和 `System` 前必须在文件头手写 `import java.lang.*;`',
        '编译器会自动隐式导入 `java.lang` 包中的类，无需手写 `import`；但 `java.util.Vector` 必须显式 `import`',
        '`java.util` 也会自动隐式导入，写 `Vector` 从不需要 `import`',
        '一个 `.java` 文件中只能写一个 `import` 语句'
      ],
      answer: 1,
      explanation: '只有 `java.lang.*` 会自动隐式导入；使用 `Vector`、`BufferedReader`、`Socket`、`Connection` 等其他包类时必须显式 `import`。'
    },
    {
      id: 'L06-EX-08', chapter: 'L06', type: 'judge', difficulty: 1,
      source: '第6讲 §11.2 · 强化拓展',
      prompt: '判断正误：接口与接口之间可以使用 `extends` 实现继承（例如 `interface SmartMeasured extends Measured`），甚至可以多继承多个父接口。',
      options: ['正确', '错误'],
      answer: 0,
      explanation: '正确。类之间单继承用 `extends`，类实现接口用 `implements`，接口继承接口用 `extends` 且允许继承多个父接口。'
    },
    {
      id: 'L06-EX-09', chapter: 'L06', type: 'fill', difficulty: 1,
      source: '第6讲 §3.1 · 强化拓展',
      prompt: '【强化填空】在子类重写父类方法时，通常在方法上方加上编译期检查注解 ______（带 `@` 符号），若签名写错编译器会立即提示。',
      expected: ['@Override'],
      displayAnswer: '@Override',
      placeholder: '请输入你的答案',
      explanation: '`@Override` 可在编译期验证该方法确实重写了父类或接口方法，避免手滑拼错签名变成普通新方法。'
    },
    {
      id: 'L06-EX-10', chapter: 'L06', type: 'fill', difficulty: 1,
      source: '第6讲 §5.2 & review-a §14 · 强化拓展',
      prompt: '【强化填空】多态调用 `Animal a = new Dog(); a.speak();` 遵循两步判定：编译时检查变量 `a` 的声明类型 `Animal`，运行时按对象的实际类型 ______ 执行重写版本。',
      expected: ['Dog'],
      displayAnswer: 'Dog',
      placeholder: '请输入你的答案',
      explanation: '编译看左边（声明类型），运行看右边（对象实际类型）。'
    },
    {
      id: 'L06-EX-11', chapter: 'L06', type: 'fill', difficulty: 1,
      source: '第6讲 §9.1 · 强化拓展',
      prompt: '【强化填空】在类的实例成员区声明 `boolean active;` 且未写初值，创建对象后该成员变量的默认值是 ______。',
      expected: ['false'],
      displayAnswer: 'false',
      placeholder: '请输入你的答案',
      explanation: '成员变量默认值：数值 `0`/`0.0`，`char` 为 `\'\\u0000\'`，`boolean` 为 `false`，引用类型为 `null`。'
    },
    {
      id: 'L06-EX-12', chapter: 'L06', type: 'code_output', difficulty: 2,
      source: '第6讲 §4.1 & §5 · 强化拓展',
      prompt: '阅读下列结合“父类引用多态 + instanceof 向下转型”的代码，写出两行输出（用 `/` 或换行分隔）：',
      code: 'class Shape {\n    String name() { return "Shape"; }\n}\nclass Circle extends Shape {\n    @Override String name() { return "Circle"; }\n    int radius() { return 5; }\n}\npublic class Main {\n    public static void main(String[] args) {\n        Shape s = new Circle();\n        System.out.println(s.name());\n        if (s instanceof Circle) {\n            Circle c = (Circle) s;\n            System.out.println(c.radius());\n        }\n    }\n}',
      expected: ['Circle\n5', 'Circle / 5', 'Circle/5'],
      displayAnswer: 'Circle\n5',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '`s.name()` 编译看 `Shape`，运行看实际类型 `Circle`，输出 `Circle`。',
        '`s instanceof Circle` 为 `true`，安全向下转型后调用 `c.radius()` 输出 `5`。'
      ],
      explanation: '父类引用可直接调用共有重写方法；访问子类特有方法 `radius()` 则先 `instanceof` 再强转。'
    },
    {
      id: 'L06-EX-13', chapter: 'L06', type: 'code_output', difficulty: 2,
      source: '第6讲 §9.2–9.4 · 强化拓展',
      prompt: '跟踪对象初始化顺序（默认值 → 显式初始化 → 构造方法），写出输出的两个整数（用 `,` 分隔）：',
      code: 'class InitDemo {\n    int x = 5;\n    int before;\n    InitDemo() {\n        before = x;\n        x = 9;\n    }\n}\npublic class Main {\n    public static void main(String[] args) {\n        InitDemo d = new InitDemo();\n        System.out.println(d.before + "," + d.x);\n    }\n}',
      expected: ['5,9', '5, 9'],
      displayAnswer: '5,9',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '第 1 步分配内存赋默认：`x=0, before=0`。',
        '第 2 步显式初始化：`x=5`。',
        '第 3 步执行构造方法：`before = x`（得 5），再 `x = 9`，输出 `5,9`。'
      ],
      explanation: '声明处的显式初始化（`int x = 5`）总是早于构造方法体执行。'
    },
    {
      id: 'L06-EX-14', chapter: 'L06', type: 'design', difficulty: 1,
      points: 15,
      source: '第6讲 §11.2–11.3 · 主观编程（基础保底 15 分）',
      prompt: '【基础编程 · 15分】编写简单的接口与双实现类：\n1. 定义接口 `interface Printable { String format(); }`；\n2. 定义 `class PlainText implements Printable`：含私有字段 `text` 与构造 `PlainText(String text)`，实现 `public String format()` 直接返回 `text`；\n3. 定义 `class BracketText implements Printable`：含私有字段 `text` 与构造 `BracketText(String text)`，实现 `public String format()` 返回 `"[" + text + "]"`。',
      starterCode: 'interface Printable {\n    String format();\n}\n\nclass PlainText implements Printable {\n    // 字段、构造、public String format()\n}\n\nclass BracketText implements Printable {\n    // 字段、构造、public String format()\n}',
      checklist: [
        '接口 `Printable` 声明 `String format();`',
        '`PlainText` 与 `BracketText` 均使用 `implements Printable`',
        '两个类重写 `format()` 时均显式声明 `public String format()`',
        '`PlainText.format()` 返回 `text`，`BracketText.format()` 返回 `"[" + text + "]"`'
      ],
      referenceCode: 'interface Printable {\n    String format();\n}\n\nclass PlainText implements Printable {\n    private String text;\n\n    public PlainText(String text) {\n        this.text = text;\n    }\n\n    @Override\n    public String format() {\n        return text;\n    }\n}\n\nclass BracketText implements Printable {\n    private String text;\n\n    public BracketText(String text) {\n        this.text = text;\n    }\n\n    @Override\n    public String format() {\n        return "[" + text + "]";\n    }\n}',
      explanation: '接口入门保底题：切记实现接口的方法必须加 `public`，否则直接编译报错！'
    },
    {
      id: 'L06-EX-15', chapter: 'L06', type: 'design', difficulty: 3,
      points: 25,
      source: '第6讲 §5, §11 & review-a §27–29 · 主观编程（25分压轴综合）',
      prompt: '【25分压轴编程 · 综合进阶】设计一个公共交通多态计费与分类统计程序：\n1. 定义接口 `interface FareCalculable { double calcFare(); }`；\n2. 定义抽象父类 `abstract class Ride implements FareCalculable`：私有字段 `int stops`，构造 `Ride(int stops)`（若 `stops <= 0` 抛 `IllegalArgumentException`），及 `public int getStops()`；\n3. 定义两个子类：\n   - `BusRide extends Ride`：`calcFare()` 返回 `2.0 + 0.5 * getStops()`；\n   - `SubwayRide extends Ride`：`calcFare()` 返回 `3.0 + 1.0 * getStops()`；\n4. 定义类 `TransitDemo`，提供两个静态方法：\n   - `public static double totalFare(Vector<Ride> rides)`：多态累加所有行程车费；\n   - `public static int countSubways(Vector<Ride> rides)`：使用 `instanceof SubwayRide` 统计地铁行程次数。',
      starterCode: 'import java.util.Vector;\n\ninterface FareCalculable {\n    double calcFare();\n}\n\nabstract class Ride implements FareCalculable {\n    // 私有字段 stops + 校验构造 + getStops()\n}\n\nclass BusRide extends Ride {\n    // super(stops) + public double calcFare()\n}\n\nclass SubwayRide extends Ride {\n    // super(stops) + public double calcFare()\n}\n\npublic class TransitDemo {\n    public static double totalFare(Vector<Ride> rides) {\n        // 多态遍历累加 calcFare()\n    }\n\n    public static int countSubways(Vector<Ride> rides) {\n        // 使用 instanceof SubwayRide 计数\n    }\n}',
      checklist: [
        '接口 `FareCalculable` 声明 `double calcFare();`',
        '`abstract class Ride implements FareCalculable` 拦截 `stops <= 0` 抛 `IllegalArgumentException`',
        '`BusRide` 与 `SubwayRide` 均 `extends Ride`、首行 `super(stops)`、以 `public double calcFare()` 实现对应计费公式',
        '`totalFare` 遍历 `Vector<Ride>` 多态累加 `r.calcFare()`',
        '`countSubways` 使用 `r instanceof SubwayRide` 统计并返回地铁次数'
      ],
      referenceCode: 'import java.util.Vector;\n\ninterface FareCalculable {\n    double calcFare();\n}\n\nabstract class Ride implements FareCalculable {\n    private int stops;\n\n    public Ride(int stops) {\n        if (stops <= 0) {\n            throw new IllegalArgumentException("站数必须大于 0");\n        }\n        this.stops = stops;\n    }\n\n    public int getStops() {\n        return stops;\n    }\n}\n\nclass BusRide extends Ride {\n    public BusRide(int stops) {\n        super(stops);\n    }\n\n    @Override\n    public double calcFare() {\n        return 2.0 + 0.5 * getStops();\n    }\n}\n\nclass SubwayRide extends Ride {\n    public SubwayRide(int stops) {\n        super(stops);\n    }\n\n    @Override\n    public double calcFare() {\n        return 3.0 + 1.0 * getStops();\n    }\n}\n\npublic class TransitDemo {\n    public static double totalFare(Vector<Ride> rides) {\n        if (rides == null) {\n            return 0.0;\n        }\n        double sum = 0.0;\n        for (Ride r : rides) {\n            if (r != null) {\n                sum += r.calcFare();\n            }\n        }\n        return sum;\n    }\n\n    public static int countSubways(Vector<Ride> rides) {\n        if (rides == null) {\n            return 0;\n        }\n        int count = 0;\n        for (Ride r : rides) {\n            if (r instanceof SubwayRide) {\n                count++;\n            }\n        }\n        return count;\n    }\n}',
      explanation: '这道 25 分压轴题把接口、抽象类、封装校验、`super` 构造链、多态遍历和 `instanceof` 类型判定全串在了一起，练透它期末压轴大题完全不怕！'
    }
  ];

  window.JAVA_REVIEW_DATA.questions.push(...qs);
})();
