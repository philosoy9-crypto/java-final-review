window.JAVA_REVIEW_DATA = window.JAVA_REVIEW_DATA || {
  days: [],
  chapters: [],
  questions: [],
  cheatSheet: []
};

window.JAVA_REVIEW_DATA.days = [
  {
    id: 'day1',
    label: 'Day 1',
    title: '基础语法与面向对象筑基',
    subtitle: '第 1～4 讲 · 夯实语法与类设计基础，扫清高频细节雷区',
    targetAccuracy: 85,
    chapters: ['L01', 'L02', 'L03', 'L04'],
    sessions: [
      {
        id: 'd1-am',
        period: '上午 · 约 2.5 小时',
        title: 'L01 基本知识概述 + L02 语言基础（上）',
        chapters: ['L01', 'L02'],
        tasks: [
          { id: 't-d1-1', text: '过一遍 L01 课件：掌握 JDK/JRE/JVM 层次、javac/java 流程与 Java 五大特点' },
          { id: 't-d1-2', text: '完成交互程序 L01 章节全部 8 题（目标 100%）' },
          { id: 't-d1-3', text: '复习 L02 上半部分：主类规则、标识符、8 种基本类型、整除取余、自增（n = n++）与短路逻辑' }
        ]
      },
      {
        id: 'd1-pm',
        period: '下午 · 约 2.5 小时',
        title: 'L02 流程控制与数组 + L03 类、对象与封装',
        chapters: ['L02', 'L03'],
        tasks: [
          { id: 't-d1-4', text: '复习 L02 下半部分：do-while、break/continue、一维与二维数组 length 规则' },
          { id: 't-d1-5', text: '完成交互程序 L02 章节全部 14 题，重点复盘代码输出题' },
          { id: 't-d1-6', text: '复习 L03 课件：构造方法无返回类型规则、封装不变量保护，完成 L03 全部 8 题' }
        ]
      },
      {
        id: 'd1-ev',
        period: '晚上 · 约 1.5 小时',
        title: 'L04 修饰符与访问控制 + Day 1 错题清零',
        chapters: ['L04'],
        tasks: [
          { id: 't-d1-7', text: '背熟 L04 访问控制矩阵与 abstract/final/static/private 非法修饰符组合' },
          { id: 't-d1-8', text: '完成交互程序 L04 章节全部 10 题' },
          { id: 't-d1-9', text: '进入「错题本」重刷并清空 Day 1 全部错题' }
        ]
      }
    ]
  },
  {
    id: 'day2',
    label: 'Day 2',
    title: '面向对象进阶与工具类算法',
    subtitle: '第 5～8 讲 · 吃透多态两步判定、接口抽象类、Vector/String 与排序查找',
    targetAccuracy: 85,
    chapters: ['L05', 'L06', 'L07', 'L08'],
    sessions: [
      {
        id: 'd2-am',
        period: '上午 · 约 3 小时',
        title: 'L05 继承与 this/super + L06 多态、构造链与接口',
        chapters: ['L05', 'L06'],
        tasks: [
          { id: 't-d2-1', text: '复习 L05 课件：非私有域继承与隐藏、super 调用父类方法，完成 L05 全部 7 题' },
          { id: 't-d2-2', text: '精读 L06 课件：重载 vs 重写、父类引用两步判定法、instanceof 向下转型、初始化顺序、接口与抽象类' },
          { id: 't-d2-3', text: '完成交互程序 L06 章节全部 14 题（全书核心大头，务必 ≥ 90%）' }
        ]
      },
      {
        id: 'd2-pm',
        period: '下午 · 约 2.5 小时',
        title: 'L07 基础类库/Vector/String + L08 递归与排序查找',
        chapters: ['L07', 'L08'],
        tasks: [
          { id: 't-d2-4', text: '复习 L07 课件：Object 方法、包装类、Vector.remove 下标前移陷阱、String 判空防 null' },
          { id: 't-d2-5', text: '完成交互程序 L07 章节全部 11 题' },
          { id: 't-d2-6', text: '复习 L08 课件：Fibonacci 递归、冒泡/选择/插入排序特征、二分查找迭代与递归，完成 L08 全部 9 题' }
        ]
      },
      {
        id: 'd2-ev',
        period: '晚上 · 约 1 小时',
        title: 'Day 2 手写代码检验与错题复盘',
        chapters: ['L06', 'L08'],
        tasks: [
          { id: 't-d2-7', text: '不看答案独立默写：迭代版二分查找 + 接口/抽象类/Vector 多态求和模板' },
          { id: 't-d2-8', text: '清空「错题本」中的 Day 2 全部错题' }
        ]
      }
    ]
  },
  {
    id: 'day3',
    label: 'Day 3',
    title: '高级编程冲刺与期末全真模拟',
    subtitle: '第 9～12 讲 + review-a · 速通异常/IO/TCP/JDBC，通关期末压轴题与限时模拟',
    targetAccuracy: 90,
    chapters: ['L09', 'L10', 'L11', 'L12', 'REV', 'PAST'],
    sessions: [
      {
        id: 'd3-am',
        period: '上午 · 约 2.5 小时',
        title: 'L09 异常与多线程 + L10 输入输出流（简答+阅读必考）',
        chapters: ['L09', 'L10'],
        tasks: [
          { id: 't-d3-1', text: '复习 L09 课件：throw vs throws、循环内外 try-catch 跟踪、Thread.start() vs run()，完成 L09 全部 11 题' },
          { id: 't-d3-2', text: '复习 L10 课件：字节流 vs 字符流（真题简答3！）、readLine() 空行 "" 与 EOF null、try-with-resources，完成 L10 全部 9 题' }
        ]
      },
      {
        id: 'd3-pm',
        period: '下午 · 约 2.5 小时',
        title: 'L11 网络 + L12 JDBC + PAST 往年真题全套实战',
        chapters: ['L11', 'L12', 'PAST'],
        tasks: [
          { id: 't-d3-3', text: '复习 L11 & L12：ServerSocket.accept() 返回 Socket、ResultSet.next() 游标初始在首行前，完成 L11(8题) + L12(8题)' },
          { id: 't-d3-4', text: '独立通关「🔥 往年真题演练（PAST）」全部 28 题（含 10 道填空、2 道简答、3 道阅读与 sumPositive/25分多态压轴）' },
          { id: 't-d3-5', text: '通关「REV 期末综合压轴」全部 21 题（含高频押题填空与简答），熟背简答四段踩分模板' }
        ]
      },
      {
        id: 'd3-ev',
        period: '晚上 · 约 1.5 小时',
        title: '100 分全真期末模拟卷 + 终极错题清零',
        chapters: ['REV', 'PAST'],
        tasks: [
          { id: 't-d3-6', text: '完成一次「🏆 100分全真期末卷」（38 题，按北工大真卷结构：20选+10填+3简答+3阅读+2设计）' },
          { id: 't-d3-7', text: '清空全部错题本，考前通读「🗺 考点溯源」与「⚡ 考前速查卡」保持手感' }
        ]
      }
    ]
  }
];

window.JAVA_REVIEW_DATA.chapters = [
  {
    id: 'L01',
    dayId: 'day1',
    unit: '第一知识单元',
    name: '第1讲 · 基本知识概述',
    slideUrl: 'https://www.memopixel.com/course/java/slides/lesson01',
    summary: 'JDK/JRE/JVM 概念层次、javac 编译与 java 启动机制、Java 平台版本与核心语言特点。',
    keyPoints: [
      '概念层次：JDK → JRE → JVM。JDK 提供 javac 编译器等开发工具并包含运行环境；JVM 执行 .class 字节码实现平台无关性。',
      '编译与执行：javac Hello.java 生成 .class，再用 java Hello 启动；运行 .class 无需重编回 .java；一个源文件定义多个类会生成多个 .class。',
      'Java 三平台：Java SE（标准/桌面核心）、Java EE（企业/分布式）、Java ME（移动/嵌入式）。',
      '对比 C/C++：无指针、无 goto、无预处理和结构体、基本类型长度固定、自动垃圾回收、用接口替代类多重继承。'
    ]
  },
  {
    id: 'L02',
    dayId: 'day1',
    unit: '第二知识单元',
    name: '第2讲 · Java 语言基础',
    slideUrl: 'https://www.memopixel.com/course/java/slides/lesson02',
    summary: '主类规则、标识符、数据类型与强转、运算符与自增陷阱、短路逻辑、位运算、流程控制与数组。',
    keyPoints: [
      '主类与文件命名：一个 .java 最多一个 public 类且须与文件名完全一致（区分大小写）；无 public 类时可任意命名；含 main 的类不一定是主类，运行入口由 java 类名决定。',
      '标识符规则：由字母、数字、_、$ 组成，不能以数字开头，不能含空格、连字符 - 或 #，区分大小写，不能是关键字。',
      '算术与自增：int 相除向零截断，% 余数符号随被除数；n = n++ 先取旧值、再自增、最后赋值把旧值写回（值不变）。',
      '短路与位运算：&&/|| 短路求值，&/| 两侧必执行；>> 算术右移补符号位，>>> 无符号右移补 0。',
      '流程与数组：do-while 至少执行一次；continue 跳本轮末尾（for 仍执行更新）；二维数组 a.length 为行数、a[i].length 为第 i 行列数。'
    ]
  },
  {
    id: 'L03',
    dayId: 'day1',
    unit: '第三知识单元',
    name: '第3讲 · 类、对象与封装',
    slideUrl: 'https://www.memopixel.com/course/java/slides/lesson03',
    summary: '抽象与封装、类的组成、对象创建、构造方法规则与类不变量保护。',
    keyPoints: [
      '抽象分为过程抽象与数据抽象；封装把数据设为 private，将不变量校验放进构造方法与受控方法，在赋值前拦截非法输入。',
      '构造方法与类名完全一致，不声明返回类型也不写 void；写了返回类型的同名方法是普通方法。',
      '未定义任何构造时系统自动生成空无参构造；一旦自定义了任意构造，系统不再自动提供无参构造。',
      '对象赋值赋的是引用而非深拷贝；new 创建对象时自动调用对应构造方法完成初始化。'
    ]
  },
  {
    id: 'L04',
    dayId: 'day1',
    unit: '第三知识单元',
    name: '第4讲 · 修饰符与访问控制',
    slideUrl: 'https://www.memopixel.com/course/java/slides/lesson04',
    summary: 'abstract/final/static/volatile 修饰符、访问控制权限矩阵与非法修饰符组合。',
    keyPoints: [
      'abstract 类不能直接 new；final 类不能被继承；final 方法不能被重写；已初始化的 final 变量/引用不能二次赋值。',
      'static 成员属于类被各实例共享，static {} 块用于静态初始化；static 方法中不能直接引用非 static 成员。',
      '非法修饰符组合：abstract 不能与 final、private、static、native 同用；普通非抽象类不能声明 abstract 方法。',
      '访问控制：public（所有类）、protected（同包 + 所有子类）、默认（同包）、private（本类）；默认类在包外整体不可访问。'
    ]
  },
  {
    id: 'L05',
    dayId: 'day2',
    unit: '第三知识单元',
    name: '第5讲 · 继承、this 与 super',
    slideUrl: 'https://www.memopixel.com/course/java/slides/lesson05',
    summary: '域的继承与隐藏、方法的继承与覆盖、this 与 super 关键字的核心用法。',
    keyPoints: [
      '子类用 extends 单继承父类，继承父类所有非私有域与方法；父类 private 成员不能在子类直接访问，须借助父类公开方法。',
      '子类同名字段会隐藏父类字段；子类同名同参方法覆盖父类方法，可在子类内用 super.方法名() 复用父类逻辑。',
      'this 指代当前对象，常用于区分成员变量与同名形参（this.title = title）或构造方法内调用重载构造 this(...)。'
    ]
  },
  {
    id: 'L06',
    dayId: 'day2',
    unit: '第三知识单元',
    name: '第6讲 · 多态、构造链、接口与包',
    slideUrl: 'https://www.memopixel.com/course/java/slides/lesson06',
    summary: '重载 vs 重写、多态两步判定法、向下转型与 instanceof、构造链与初始化顺序、接口抽象类与包。',
    keyPoints: [
      '重载看参数列表（仅改返回类型或形参名不算）；重写要求父子类同签名且子类不能缩小访问权限。',
      '多态调用两步判定：编译时看引用的声明类型（检查签名是否可见），运行时看对象的实际类型（执行重写实现）。',
      '向下转型前先用 instanceof 判断，实际类型不兼容时运行时抛出 ClassCastException。',
      '构造链与初始化：子类构造默认插 super()，父类无无参构造则必须显式 super(...)；成员有默认值（0/false/null），局部变量使用前必须显式赋值。',
      '接口含 public static final 常量与 public abstract 方法，可多实现，实现方法须写 public；package 须为源文件首条且至多一条。'
    ]
  },
  {
    id: 'L07',
    dayId: 'day2',
    unit: '第四知识单元',
    name: '第7讲 · 基础类库、Vector 与 String',
    slideUrl: 'https://www.memopixel.com/course/java/slides/lesson07',
    summary: 'Object 类、包装类、Math 与 System、Vector 动态向量增删改查、String 常用方法与判空。',
    keyPoints: [
      'Object 是所有类的根类：equals 默认比引用，toString 默认输出 类名@哈希，clone 需实现 Cloneable。',
      '包装类：Integer.parseInt 返回 int，Integer.valueOf 返回 Integer 对象；Math.round(-0.5) == 0。',
      'Vector 与数组对比：长度可变、只存对象引用、用 size() 和 get(i)；remove(int index) 按下标删除且后续元素前移，set(i, v) 返回旧值。',
      'String：charAt(i) 从 0 起返回 char；"".isEmpty() 为 true、" ".isEmpty() 为 false；调用前务必确认引用非 null。'
    ]
  },
  {
    id: 'L08',
    dayId: 'day2',
    unit: '第四知识单元',
    name: '第8讲 · 递归、排序与查找算法',
    slideUrl: 'https://www.memopixel.com/course/java/slides/lesson08',
    summary: '斐波那契递归、冒泡/选择/插入排序过程与交换次数、顺序与二分查找、基础数据结构。',
    keyPoints: [
      '递归需明确基线终止条件与递推公式，如 Fibonacci：F(0)=0, F(1)=1, F(n)=F(n-1)+F(n-2)。',
      '冒泡排序相邻交换把大数沉底，某趟交换为 0 可提前 break；选择排序每趟选最小值下标后交换一次；插入排序在已有序时移动 0 次。',
      '二分查找（对分查找）要求数组有序：循环条件 low <= high，mid = (low + high) / 2，更新 low = mid + 1 或 high = mid - 1，未命中返回 -1。',
      '了解链表、队列（先进先出 FIFO）、堆栈（后进先出 LIFO）、二叉树等基本结构。'
    ]
  },
  {
    id: 'L09',
    dayId: 'day3',
    unit: '第五知识单元',
    name: '第9讲 · 异常处理与多线程',
    slideUrl: 'https://www.memopixel.com/course/java/slides/lesson09',
    summary: '错误分类、系统与自定义异常、throw/throws、try-catch-finally 执行顺序、Thread/Runnable 与同步。',
    keyPoints: [
      'throw 在方法内抛出异常对象；throws 在方法头声明可能抛出的异常类型；受检异常必须捕获或声明抛出。',
      'try 内抛异常后跳到首个匹配的 catch，try 后续语句跳过；finally 在离开前始终执行；循环内捕获异常后循环继续下一轮。',
      '多线程两种方式：继承 Thread 或实现 Runnable 后传入 new Thread(r)；必须调用 start() 启动新线程，直接调 run() 只是普通方法调用。',
      '多线程共享数据时使用 synchronized 实现互斥与同步；Thread.sleep() 需处理 InterruptedException。'
    ]
  },
  {
    id: 'L10',
    dayId: 'day3',
    unit: '第五知识单元',
    name: '第10讲 · 输入输出流（I/O）',
    slideUrl: 'https://www.memopixel.com/course/java/slides/lesson10',
    summary: '字节流与字符流体系、结点流与过滤流、readLine 空行与 EOF、try-with-resources 自动关闭。',
    keyPoints: [
      '四大抽象基类：字节流 InputStream/OutputStream，字符流 Reader/Writer，均不能直接实例化。',
      'FileInputStream/FileOutputStream 读写原始字节（read 返回 -1 表示结束）；FileReader/FileWriter 读写文本字符。',
      'BufferedReader.readLine() 读到空行返回空字符串 ""，到达文件末尾没有新行时返回 null。',
      'try-with-resources 在正常离开或因异常退出时自动关闭声明的资源对象。'
    ]
  },
  {
    id: 'L11',
    dayId: 'day3',
    unit: '第五知识单元',
    name: '第11讲 · Java 网络编程',
    slideUrl: 'https://www.memopixel.com/course/java/slides/lesson11',
    summary: 'IP/端口/URL、InetAddress、TCP 与 UDP 区别、ServerSocket 与 Socket 双向流通信。',
    keyPoints: [
      '127.0.0.1 / localhost 为本机回环地址；TCP 提供可靠有序字节流（ServerSocket/Socket），UDP 按数据报无连接发送（DatagramSocket）。',
      '服务器用 ServerSocket 监听并调用阻塞方法 accept()，返回已连接的 Socket，回复时必须用该 Socket（而非 ServerSocket）。',
      '客户端用 new Socket(host, port) 连接，通过 getOutputStream() 发送、getInputStream() 接收。',
      '按行收发文本时，用 InputStreamReader/OutputStreamWriter + BufferedReader/BufferedWriter，消息末尾加换行并 flush()。'
    ]
  },
  {
    id: 'L12',
    dayId: 'day3',
    unit: '第五知识单元',
    name: '第12讲 · JDBC 数据库访问',
    slideUrl: 'https://www.memopixel.com/course/java/slides/lesson12',
    summary: 'JDBC 连接/执行/读取三步曲、ResultSet 游标机制、try-with-resources 与 Connector/J 运行配置。',
    keyPoints: [
      '三步曲：① DriverManager.getConnection(...) 得 Connection；② conn.createStatement() 后 stmt.executeQuery(sql) 执行 SELECT 得 ResultSet；③ while (rs.next()) 读列。',
      'ResultSet 游标最初位于第一行之前！必须先调用 rs.next() 返回 true 才能调用 rs.getInt()/rs.getString()。',
      '若查询结果为空，第一次 rs.next() 即返回 false，循环体执行 0 次。',
      '用 try-with-resources 自动关闭 Connection/Statement/ResultSet；-cp 分隔符在 Windows 为分号 ;，Linux/macOS 为冒号 :。'
    ]
  },
  {
    id: 'REV',
    dayId: 'day3',
    unit: '期末总复习',
    name: 'review-a · 期末综合压轴专项',
    heat: 3,
    slideUrl: 'https://www.memopixel.com/course/java/slides/review-a',
    summary: '对齐官方期末复习课件 review-a：全真课末自测、高频填空与简答押题、代码阅读与三大设计题。',
    keyPoints: [
      '基础题：先看类型、运算规则与下标，再判结果（标识符、整除取余、n=n++、数组长度、isEmpty、两步判定、Vector.remove、readLine、start/next/Socket）。',
      '简答题：用「定义 + 规则/区别 + 举例 + 作用/原因」四段模板踩满 5 分（重点背方法重写、I/O 字符/字节输出流、构造方法、JDK/JRE/JVM）。',
      '阅读题：列表格记录每轮变量值、走过的分支/catch/finally 与实际输出（重点练习边界改写与循环内异常）。',
      '设计题：15 分数组条件统计（sumPositive / countAtMost）+ 25 分 OOP 多态综合（interface → abstract → 子类 → Vector<父类>）。'
    ]
  },
  {
    id: 'PAST',
    dayId: 'day3',
    unit: '往年真题',
    name: '🔥 往年真题演练（第3～8页+25分预判）',
    heat: 3,
    slideUrl: 'https://www.memopixel.com/course/java/slides/review-a',
    summary: '收录北方工业大学往年期末真题实拍全部 27 题（选择10–20、填空1–10、简答2–3、阅读1–3、设计1）+ 25 分压轴预判题，每题精准溯源单元与讲次。',
    keyPoints: [
      '真题整卷满分 100 分：选择 20×1 + 填空 10×1 + 简答 3×5 + 程序阅读 3×5 + 程序设计 15+25。',
      '填空 10 题几乎全是送分基础：&&、3、//、package、this、abstract、"Ja"、float、false、char。',
      '简答第 2、3 题直击「方法重写」和「字符输出流 vs 字节输出流 + 关闭流原因」，务必按踩分点默背。',
      '阅读三件套（for-each 边界改写、Animal/Dog 多态、x/y 除零异常）+ 设计题 sumPositive(15分) 与 25 分 OOP 多态压轴构成最高得分核心！'
    ]
  }
];

window.JAVA_REVIEW_DATA.cheatSheet = [
  { tag: 'L01', title: 'JDK / JRE / JVM 与编译运行', rule: 'JDK ⊃ JRE ⊃ JVM。javac 将 .java 编译为 .class，java 类名（不带 .class）启动执行，无需重编回 .java。' },
  { tag: 'L02', title: '标识符与主类文件名', rule: '只能由字母、数字、_、$ 组成，数字不能开头，禁空格/-/ # 和关键字；public class X 必在 X.java（区分大小写）。' },
  { tag: 'L02', title: '整除、取余与自增陷阱', rule: 'int/int 向零截断，% 符号同被除数；n = n++ 先交旧值再自增最后写回旧值（值不变），单独 n++ 才加 1。' },
  { tag: 'L02', title: '短路、循环与二维数组', rule: '&&/|| 短路，&/| 两侧都算；do-while 至少 1 次；continue 仍跑 for 更新；a.length 是行数，a[i].length 是第 i 行长。' },
  { tag: 'L03', title: '构造方法与封装不变量', rule: '构造与类同名且无返回类型（禁 void）；自定义构造后默认无参构造消失。字段 private，构造与 setter 赋值前校验非法值。' },
  { tag: 'L04', title: '修饰符与访问权限雷区', rule: 'abstract 禁搭 final/private/static/native；static 方法不能直接用实例成员；protected = 同包 + 所有子类。' },
  { tag: 'L06', title: '重载重写与多态两步法', rule: '重载看参数列表（仅改返回不算）；父类 ref = new 子类() 时：编译看声明类型（能否调），运行看实际类型（执行谁）。' },
  { tag: 'L06', title: '向下转型、初始化与接口', rule: '强转前先 instanceof 防 ClassCastException；成员默认 0/false/null，局部变量须先赋值；接口多实现且实现方法必写 public。' },
  { tag: 'L07', title: 'Vector 下标与 String 判空', rule: 'Vector.remove(0) 按下标删且后面元素前移；charAt 从 0 起；"".isEmpty()==true，" ".isEmpty()==false；防 null 判空。' },
  { tag: 'L08', title: '排序特征与二分查找', rule: '冒泡某趟 0 交换可提前 break；选择每趟找 minIndex；插入对有序数组 0 移动；二分查找前提有序，while(low<=high)。' },
  { tag: 'L09', title: '异常与多线程', rule: 'throw 抛对象，throws 写方法头；finally 必执行；循环内捕获后继续迭代。启动新线程用 Thread.start()，直接调 run() 不是新线程。' },
  { tag: 'L10', title: 'I/O 流与自动关闭', rule: '字节 FileInputStream（EOF 返 -1），字符 FileReader；BufferedReader.readLine() 空行返 ""，EOF 返 null；try-with-resources 自动关闭。' },
  { tag: 'L11', title: 'TCP Socket 与 UDP', rule: 'TCP 服务端 ServerSocket.accept() 返回已连接的 Socket，用它 getInputStream/getOutputStream 回复并 flush；UDP 用 DatagramSocket。' },
  { tag: 'L12', title: 'JDBC 三步曲与游标', rule: 'getConnection → createStatement → executeQuery(sql)。ResultSet 游标初始在首行前，必须先 rs.next() 为 true 才能取值；空集循环 0 次。' }
];
