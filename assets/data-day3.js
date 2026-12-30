(function () {
  const qs = [
    // ==================== L09 (11 题) ====================
    {
      id: 'L09-01',
      chapter: 'L09',
      type: 'single',
      difficulty: 1,
      source: '第9讲 §1.1',
      prompt: '下列三种代码问题中，属于【运行错误（Runtime Error）】的是？',
      options: [
        '使用了一个尚未声明的变量 `i = 30;`',
        '执行整数除法 `int i = 1 / 0;`',
        '本想算两数之和却误写成 `n2 += n1 + n2;` 导致结果不对',
        '方法声明漏写了右大括号 `}`'
      ],
      answer: 1,
      explanation: '未声明变量和漏括号是语法错误（编译期拦截）；公式写错是逻辑错误；`1 / 0` 编译通过但运行时抛出 `ArithmeticException`，属于运行错误。'
    },
    {
      id: 'L09-02',
      chapter: 'L09',
      type: 'single',
      difficulty: 1,
      source: '第9讲 §1.2.1 & §1.2.2',
      prompt: '执行 `Integer.parseInt("23.5")` 时，JVM 会抛出哪种系统异常？',
      options: [
        'ArithmeticException',
        'ArrayIndexOutOfBoundsException',
        'NumberFormatException',
        'FileNotFoundException'
      ],
      answer: 2,
      explanation: '`"23.5"` 不是合法的整型字符串格式，`Integer.parseInt` 会抛出 `java.lang.NumberFormatException`。'
    },
    {
      id: 'L09-03',
      chapter: 'L09',
      type: 'single',
      difficulty: 1,
      source: '第9讲 §1.2 & review-a §18',
      prompt: '关于关键字 `throw` 与 `throws` 的区别，下列描述完全正确的是？',
      options: [
        'throw 写在方法声明中列出异常类型；throws 写在方法体中抛出异常对象',
        'throw 是语句，用于在方法体内抛出具体异常对象；throws 写在方法声明头，列出可能抛出的异常类型',
        '两者完全等价，可以任意互换',
        'throw 只能用于自定义异常，throws 只能用于系统异常'
      ],
      answer: 1,
      explanation: '牢记形态区别：`throw new IllegalArgumentException();`（语句，抛对象）；`void foo() throws IOException`（方法头，声明异常类）。'
    },
    {
      id: 'L09-04',
      chapter: 'L09',
      type: 'single',
      difficulty: 2,
      source: '第9讲 §1.2.2',
      prompt: '定义了自定义受检异常 `class NegativeAgeException extends Exception`。若在 `main` 中直接写 `throw new NegativeAgeException("err");`，既不用 `try-catch` 捕获，也不在 `main` 上写 `throws NegativeAgeException`，结果会怎样？',
      options: [
        '编译通过，运行时忽略该异常',
        '编译报错：unreported exception NegativeAgeException; must be caught or declared to be thrown',
        '编译通过，运行时自动转为 NullPointerException',
        '仅当 age < 0 时才在编译期报错'
      ],
      answer: 1,
      explanation: '直接继承 `Exception`（而非 `RuntimeException`）的异常属于受检异常，编译器强制要求必须用 `try-catch` 处理或在方法头用 `throws` 声明。'
    },
    {
      id: 'L09-05',
      chapter: 'L09',
      type: 'code_output',
      difficulty: 2,
      source: '第9讲 §1.3',
      prompt: '仔细观察 `try` 在 `for` 循环【外侧】的情况，写出下面代码的逐行输出（用 `/` 或换行分隔）：',
      code: 'try {\n    for (int i = 1; i >= -1; i--) {\n        int j = 8 / i;\n        System.out.println("i:" + i);\n    }\n} catch (ArithmeticException e) {\n    System.out.println("err");\n} finally {\n    System.out.println("fin");\n}\nSystem.out.println("end");',
      expected: ['i:1\nerr\nfin\nend', 'i:1 / err / fin / end', 'i:1/err/fin/end'],
      displayAnswer: 'i:1\nerr\nfin\nend',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        'i=1：`8 / 1 = 8`，打印 `i:1`。',
        'i=0：`8 / 0` 抛异常，直接跳出整个 for 循环进入 `catch`，打印 `err`（i=-1 不再执行！）。',
        '执行 `finally` 打印 `fin`。',
        '异常处理完毕，继续执行后续语句打印 `end`。'
      ],
      explanation: '对比 `try` 在循环外 vs 循环内：`try` 包裹整个循环时，异常一抛出就会直接中断循环跳入 `catch`。'
    },
    {
      id: 'L09-06',
      chapter: 'L09',
      type: 'code_output',
      difficulty: 2,
      source: 'review-a §19 & §20',
      prompt: '【review-a 经典原题】仔细观察 `try` 在 `for` 循环【内侧】的情况，写出逐行输出（用 `/` 或换行分隔）：',
      code: 'int total = 2;\nfor (int divisor : new int[]{3, 0, 4}) {\n    try {\n        total += 12 / divisor;\n    } catch (ArithmeticException e) {\n        System.out.println("skip");\n    } finally {\n        System.out.println(total);\n    }\n}',
      expected: ['6\nskip\n6\n9', '6 / skip / 6 / 9', '6/skip/6/9'],
      displayAnswer: '6\nskip\n6\n9',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '第 1 轮（divisor=3）：`total = 2 + 12/3 = 6`，不进 catch，finally 打印 `6`。',
        '第 2 轮（divisor=0）：`12 / 0` 抛异常，未完成赋值，`total` 保持 6；进 catch 打印 `skip`，随后 finally 打印 `6`。',
        '第 3 轮（divisor=4）：异常已在循环内处理，循环继续！`total = 6 + 12/4 = 9`，finally 打印 `9`。'
      ],
      explanation: '异常在循环体内部被捕获处理后，循环继续执行后续迭代；且 `finally` 每次离开 try-catch 时都会执行。'
    },
    {
      id: 'L09-07',
      chapter: 'L09',
      type: 'judge',
      difficulty: 1,
      source: '第9讲 §1.3 & review-a §18',
      prompt: '判断正误：在 `try-catch-finally` 结构中，只有当 `try` 块抛出了异常且被 `catch` 捕获时，`finally` 块才会被执行。',
      options: ['正确', '错误'],
      answer: 1,
      explanation: '错误。无论 `try` 块是否发生异常、异常是否被捕获，只要正常或异常退出该结构，`finally` 块都会执行。'
    },
    {
      id: 'L09-08',
      chapter: 'L09',
      type: 'single',
      difficulty: 1,
      source: '第9讲 §2.1 & review-a §22',
      prompt: '已知 `ThreadDemo extends Thread` 重写了 `run()` 方法。创建 `ThreadDemo t = new ThreadDemo();` 后，启动新线程的正确方式是？',
      options: [
        '直接调用 t.run();',
        '调用 t.start();',
        '调用 Thread.run(t);',
        '调用 t.sleep(0);'
      ],
      answer: 1,
      explanation: '必须调用 `t.start()` 由 JVM 创建并调度新线程来执行 `run()`；直接调用 `t.run()` 只是在当前线程中进行一次普通方法调用，不会启动新线程。'
    },
    {
      id: 'L09-09',
      chapter: 'L09',
      type: 'single',
      difficulty: 1,
      source: '第9讲 §2.2',
      prompt: '通过实现 `Runnable` 接口（`class MyTask implements Runnable`）创建并启动新线程的标准写法是？',
      options: [
        'new MyTask().start();',
        'new Thread(new MyTask()).start();',
        'Runnable.start(new MyTask());',
        'new MyTask().run();'
      ],
      answer: 1,
      explanation: '`Runnable` 接口本身没有 `start()` 方法，必须将其实例作为参数传入 `new Thread(runnable)`，再调用 `Thread` 对象的 `start()`。'
    },
    {
      id: 'L09-10',
      chapter: 'L09',
      type: 'single',
      difficulty: 2,
      source: '第9讲 §2.2',
      prompt: '多个线程共享同一个 `Runnable` 实例的成员变量 `private int i = 0;` 并同时读写时，为防止竞态错乱，应使用哪个关键字实现互斥与同步？',
      options: ['volatile', 'synchronized', 'final', 'abstract'],
      answer: 1,
      explanation: '第 9 讲末尾示例展示：使用 `synchronized (this) { ... }`（或同步方法）保证同一时刻只有一个线程进入临界区修改共享变量 `i`。'
    },
    {
      id: 'L09-11',
      chapter: 'L09',
      type: 'single',
      difficulty: 1,
      source: '第9讲 §1.2.1 & §2.1',
      prompt: '调用 `Thread.sleep(5)` 让线程休眠时，必须捕获或声明抛出哪一种受检异常？',
      options: ['ArithmeticException', 'InterruptedException', 'IOException', 'UnknownHostException'],
      answer: 1,
      explanation: '线程在睡眠或等待过程中可能被其他线程打断，因此 `Thread.sleep(...)` 声明抛出受检异常 `InterruptedException`。'
    },

    // ==================== L10 (9 题) ====================
    {
      id: 'L10-01',
      chapter: 'L10',
      type: 'single',
      difficulty: 1,
      source: '第10讲 §1 & §2',
      prompt: '关于 Java I/O 流的四大基类 `InputStream`、`OutputStream`、`Reader`、`Writer`，下列说法正确的是？',
      options: [
        '前两者面向字节，后两者面向字符，且四个类都是不能直接实例化的抽象类',
        '前两者面向字符，后两者面向字节，且都可以直接 new',
        'InputStream 和 Reader 是接口，OutputStream 和 Writer 是普通类',
        '只有 FileInputStream 是抽象类，InputStream 可以直接 new'
      ],
      answer: 0,
      explanation: '四大根类均以 `public abstract class` 声明，分别对应字节输入/输出流与字符输入/输出流，不能直接实例化。'
    },
    {
      id: 'L10-02',
      chapter: 'L10',
      type: 'single',
      difficulty: 1,
      source: '第10讲 §5 & 第11讲 §3.1 & review-a §21',
      prompt: '需要“从图片文件读取原始字节”以及“从文本笔记按字符读取内容”，分别最适合选用哪两个类？',
      options: [
        'FileReader、FileInputStream',
        'FileInputStream、FileReader',
        'FileOutputStream、FileWriter',
        'BufferedWriter、BufferedOutputStream'
      ],
      answer: 1,
      explanation: '`FileInputStream` 是面向字节的文件输入流（适合图片等二进制数据）；`FileReader` 是面向字符的文件输入流（适合文本文件）。'
    },
    {
      id: 'L10-03',
      chapter: 'L10',
      type: 'single',
      difficulty: 1,
      source: '第10讲 §5.1.1',
      prompt: '使用 `FileInputStream` 的 `fis.read(byte[] buf)` 循环读取文件时，方法返回什么值表示已经到达文件末尾？',
      options: ['0', 'null', '-1', 'false'],
      answer: 2,
      explanation: '字节流/字符流的 `read(...)` 方法返回实际读取的字节/字符数，到达文件末尾没有更多数据时返回 `-1`。'
    },
    {
      id: 'L10-04',
      chapter: 'L10',
      type: 'single',
      difficulty: 2,
      source: '第10讲 §3 & §4',
      prompt: '在 `new BufferedInputStream(new FileInputStream("./input.png"))` 中，`FileInputStream` 与 `BufferedInputStream` 分别属于？',
      options: [
        '都是结点流',
        'FileInputStream 是结点流（直接连数据源），BufferedInputStream 是过滤流（包装其他流提供缓冲）',
        'FileInputStream 是过滤流，BufferedInputStream 是结点流',
        '两者都是面向字符的流'
      ],
      answer: 1,
      explanation: '结点流直接与文件、数组等数据源相连；过滤流（装饰/包装流）包装在已有流之外，提供缓冲、编码转换等增强功能。'
    },
    {
      id: 'L10-05',
      chapter: 'L10',
      type: 'single',
      difficulty: 2,
      source: '第10讲 §5.2.1 & 第11讲 §2.4',
      prompt: '`InputStreamReader` 在 Java I/O 体系中的核心作用是什么？',
      options: [
        '将字符流转换成字节流输出到文件',
        '将底层的字节输入流按指定字符编码解码为字符输入流',
        '直接按行写入文本并自动换行',
        '自动压缩图片文件大小'
      ],
      answer: 1,
      explanation: '`InputStreamReader` 是字节流到字符流的桥梁，常用于把 `FileInputStream` 或 `socket.getInputStream()` 解码为字符流再套上 `BufferedReader`。'
    },
    {
      id: 'L10-06',
      chapter: 'L10',
      type: 'single',
      difficulty: 1,
      source: 'review-a §21 & §34',
      prompt: '【review-a 课末自测原题】`BufferedReader.readLine()` 读到文件中的【空行】，以及到达【文件末尾】没有新内容时，分别返回什么？',
      options: [
        'null、空字符串 ""',
        '空字符串 ""、null',
        '空字符串 ""、空字符串 ""',
        '"\\n"、-1'
      ],
      answer: 1,
      explanation: '空行是有效的一行，去除换行符后返回空字符串 `""`；只有到达文件末尾（EOF）读不到新行时才返回 `null`。'
    },
    {
      id: 'L10-07',
      chapter: 'L10',
      type: 'code_output',
      difficulty: 2,
      source: '第10讲 §5.2.3',
      prompt: '文件 `ncut.txt` 内容为 `"北方工业大学信息学院"`（共 10 字）。写出下面两行 `new String(buf)` 的输出（用 `/` 或换行分隔）：',
      code: 'char[] buf = {\'*\', \'*\', \'*\', \'*\', \'*\', \'*\', \'*\', \'*\', \'*\', \'*\'};\ntry (BufferedReader br = new BufferedReader(new FileReader("ncut.txt"))) {\n    int n = br.read(buf, 0, 6);\n    System.out.println(new String(buf));\n    br.read(buf, n, 4);\n    System.out.println(new String(buf));\n}',
      expected: ['北方工业大学****\n北方工业大学信息学院', '北方工业大学**** / 北方工业大学信息学院', '北方工业大学****/北方工业大学信息学院'],
      displayAnswer: '北方工业大学****\n北方工业大学信息学院',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '首次 `br.read(buf, 0, 6)` 从下标 0 覆盖写入前 6 个汉字 `"北方工业大学"`，后 4 位仍为 `*`，输出 `北方工业大学****`，返回 `n = 6`。',
        '第二次 `br.read(buf, 6, 4)` 从下标 6 继续写入后 4 个汉字 `"信息学院"`，输出 `北方工业大学信息学院`。'
      ],
      explanation: '`read(char[] cbuf, int off, int len)` 从数组 `off` 下标开始覆盖写入最多 `len` 个字符，不会改动数组其余位置。'
    },
    {
      id: 'L10-08',
      chapter: 'L10',
      type: 'single',
      difficulty: 1,
      source: '第10讲 §5.1.1 & review-a §21',
      prompt: '关于 `try (BufferedReader in = new BufferedReader(new FileReader("cities.txt"))) { ... }`（try-with-resources），下列说法正确的是？',
      options: [
        '只有在没有抛出异常时才会自动关闭资源，抛异常后必须手动 close()',
        '无论是正常离开 try 块还是因异常退出，都会自动关闭括号中声明的资源',
        '必须在 catch 块里再写一次 in.close() 才能编译通过',
        '只适用于字节流，不适用于字符流和 JDBC 连接'
      ],
      answer: 1,
      explanation: '任何实现了 `AutoCloseable`/`Closeable` 的资源写在 `try (...)` 中，无论正常结束还是异常退出都会自动关闭。'
    },
    {
      id: 'L10-09',
      chapter: 'L10',
      type: 'design',
      difficulty: 2,
      source: 'review-a §21 & §35',
      prompt: '【文件读取实操】使用 `try-with-resources` 与 `BufferedReader` 逐行读取文本文件 `"cities.txt"`，统计其中【非空行】（`!line.isEmpty()`）的数量并打印总数。',
      starterCode: 'import java.io.*;\n\npublic class CountLines {\n    public static void main(String[] args) throws IOException {\n        int nonEmpty = 0;\n        // 使用 try-with-resources 打开文件并循环读取\n    }\n}',
      checklist: [
        '使用 `try (BufferedReader in = new BufferedReader(new FileReader("cities.txt")))` 自动关闭资源',
        '循环条件写作 `while ((line = in.readLine()) != null)` 正确判断文件末尾',
        '在循环体内判断 `if (!line.isEmpty()) nonEmpty++;` 跳过空行',
        '循环结束后输出统计结果 `System.out.println(nonEmpty);`'
      ],
      referenceCode: 'import java.io.*;\n\npublic class CountLines {\n    public static void main(String[] args) throws IOException {\n        int nonEmpty = 0;\n        try (BufferedReader in = new BufferedReader(new FileReader("cities.txt"))) {\n            String line;\n            while ((line = in.readLine()) != null) {\n                if (!line.isEmpty()) {\n                    nonEmpty++;\n                }\n            }\n        }\n        System.out.println(nonEmpty);\n    }\n}',
      explanation: '牢记 `readLine()` 的双返回值语义：空行返回 `""`（继续循环但可按 `!line.isEmpty()` 过滤），文件结束返回 `null`（终止循环）。'
    },

    // ==================== L11 (8 题) ====================
    {
      id: 'L11-01',
      chapter: 'L11',
      type: 'single',
      difficulty: 1,
      source: '第11讲 §1.3',
      prompt: '在 URL `http://localhost:8080/checkin?course=java` 中，`8080`、`/checkin` 与 `course=java` 分别代表 URL 的哪三部分？',
      options: [
        '主机、协议、端口',
        '端口、路径、查询（Query）',
        '路径、端口、主机',
        '协议、查询、路径'
      ],
      answer: 1,
      explanation: '该 URL 五要素依次为：协议 `http`、主机 `localhost`、端口 `8080`、路径 `/checkin`、查询 `course=java`。'
    },
    {
      id: 'L11-02',
      chapter: 'L11',
      type: 'single',
      difficulty: 1,
      source: '第11讲 §1.1 & review-a §22',
      prompt: '关于 Java 网络编程中 TCP 与 UDP 对应的核心类，下列匹配正确的是？',
      options: [
        'TCP 服务端：ServerSocket；TCP 客户端：Socket；UDP：DatagramSocket',
        'TCP 服务端：Socket；TCP 客户端：ServerSocket；UDP：InetAddress',
        'TCP 服务端：DatagramSocket；TCP 客户端：Socket；UDP：ServerSocket',
        'TCP 与 UDP 都只能使用 ServerSocket'
      ],
      answer: 0,
      explanation: 'TCP 面向连接，服务端用 `ServerSocket` 监听接入、双方用 `Socket` 通信；UDP 无连接按数据报收发，使用 `DatagramSocket`。'
    },
    {
      id: 'L11-03',
      chapter: 'L11',
      type: 'single',
      difficulty: 1,
      source: '第11讲 §2.2 课堂投票原题',
      prompt: '【课堂投票原题】服务器执行了以下两行代码，现在要向接入的这个客户端发送回复，应当使用哪个对象？',
      code: 'ServerSocket listener = new ServerSocket(3456);\nSocket connection = listener.accept();',
      options: ['listener', 'connection', '两个都可以', '必须重新 new 一个 Socket'],
      answer: 1,
      explanation: '`ServerSocket`（`listener`）只负责监听端口，`accept()` 返回已连接的 `Socket`（`connection`），服务器必须通过 `connection.getOutputStream()` 回复客户端。'
    },
    {
      id: 'L11-04',
      chapter: 'L11',
      type: 'single',
      difficulty: 1,
      source: '第11讲 §2.1 & §3.1',
      prompt: '关于 `ServerSocket.accept()` 方法，下列描述正确的是？',
      options: [
        '立即返回 boolean 表示端口是否空闲',
        '是一个阻塞方法，等待客户端连接接入后返回一个 Socket 对象',
        '直接读取客户端发来的第一行字符串',
        '用于关闭服务器监听端口'
      ],
      answer: 1,
      explanation: '`listener.accept()` 会阻塞当前线程，直到有客户端建立 TCP 连接时才返回代表该连接的 `Socket` 对象。'
    },
    {
      id: 'L11-05',
      chapter: 'L11',
      type: 'single',
      difficulty: 1,
      source: '第11讲 §3.1 课末自测原题',
      prompt: '【课末自测原题】TCP 客户端建立 `Socket socket = new Socket("127.0.0.1", 3456);` 后，发送消息和读取服务器回复分别从 `socket` 取得哪个流？',
      options: [
        '发送用 getInputStream()，读取用 getOutputStream()',
        '发送用 getOutputStream()，读取用 getInputStream()',
        '发送和读取都用 getInputStream()',
        '发送用 accept()，读取用 bind()'
      ],
      answer: 1,
      explanation: '从当前程序视角看：“往外发”是输出流 `socket.getOutputStream()`，“往里收”是输入流 `socket.getInputStream()`。'
    },
    {
      id: 'L11-06',
      chapter: 'L11',
      type: 'single',
      difficulty: 2,
      source: '第11讲 §2.5 & §2.6',
      prompt: '在课件的 TCP 校园签到程序中，服务端用 `BufferedReader.readLine()` 读取客户端请求。客户端使用 `BufferedWriter` 发送 `"签到"` 时为什么必须加上 `"\\n"` 并调用 `out.flush()`？',
      options: [
        '因为 Java 的 String 不支持没有换行符的字符串',
        'readLine() 需遇到换行符或流结束才返回，且 flush() 确保缓冲中的数据立即发送到网络而非滞留内存缓冲区',
        '不加 flush() 会导致编译错误',
        '加换行符只是为了控制台排版好看，不加也能立刻返回'
      ],
      answer: 1,
      explanation: '如果没有换行符且不关闭输出流，服务端 `readLine()` 会一直阻塞等待行结束；如果不 `flush()`，数据可能停留在 `BufferedWriter` 缓冲区未真正发出。'
    },
    {
      id: 'L11-07',
      chapter: 'L11',
      type: 'single',
      difficulty: 1,
      source: '第11讲 §1.2',
      prompt: '下列哪行代码可以把主机名 `"localhost"` 解析为对应的 IP 地址字符串（如 `"127.0.0.1"`）？',
      options: [
        'InetAddress.getByName("localhost").getHostAddress()',
        'Socket.getIP("localhost")',
        'ServerSocket.resolve("localhost")',
        'DriverManager.getHost("localhost")'
      ],
      answer: 0,
      explanation: '第 11 讲演示：`InetAddress ia = InetAddress.getByName(host);` 再调用 `ia.getHostAddress()` 获取 IP，`ia.getHostName()` 获取主机名。'
    },
    {
      id: 'L11-08',
      chapter: 'L11',
      type: 'code_output',
      difficulty: 2,
      source: '第11讲 §2.5 & §2.7',
      prompt: '服务端维护计数器 `int number = 0;`，对每条请求计算：`String reply = "签到".equals(request) ? "签到成功 #" + number++ : "未知请求";`。客户端依次发送 `"签到"`、`"查询"`、`"签到"`，服务端依次返回哪三行（用 `/` 或换行分隔）？',
      code: 'int number = 0;\nString[] reqs = {"签到", "查询", "签到"};\nfor (String request : reqs) {\n    String reply = "签到".equals(request)\n        ? "签到成功 #" + number++ : "未知请求";\n    System.out.println(reply);\n}',
      expected: ['签到成功 #0\n未知请求\n签到成功 #1', '签到成功 #0 / 未知请求 / 签到成功 #1', '签到成功 #0/未知请求/签到成功 #1'],
      displayAnswer: '签到成功 #0\n未知请求\n签到成功 #1',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '第 1 次 `"签到"`：匹配，先用旧值 0 输出 `签到成功 #0`，`number` 变为 1。',
        '第 2 次 `"查询"`：不匹配，不执行 `number++`，输出 `未知请求`。',
        '第 3 次 `"签到"`：匹配，用当前值 1 输出 `签到成功 #1`，`number` 变为 2。'
      ],
      explanation: '后置 `number++` 从 0 开始编号，且仅在三目运算符真分支执行时才会自增。'
    },

    // ==================== L12 (8 题) ====================
    {
      id: 'L12-01',
      chapter: 'L12',
      type: 'single',
      difficulty: 1,
      source: '第12讲 §3 课末自测原题',
      prompt: '【课末自测原题】在 JDBC 查询的三个核心调用中，哪一个真正执行了 `SELECT` 语句并返回 `ResultSet`？',
      options: [
        'DriverManager.getConnection(...)',
        'conn.createStatement()',
        'stmt.executeQuery(sql)',
        'rs.next()'
      ],
      answer: 2,
      explanation: '`getConnection(...)` 建立数据库连接；`createStatement()` 创建用于发送 SQL 的语句对象；`stmt.executeQuery(sql)` 才真正执行 `SELECT` 并返回 `ResultSet`。'
    },
    {
      id: 'L12-02',
      chapter: 'L12',
      type: 'single',
      difficulty: 1,
      source: '第12讲 §2.2 课堂投票原题 & review-a §22',
      prompt: '【课堂投票原题】执行 `ResultSet rs = stmt.executeQuery(sql);` 已知查询返回两行，此时尚未调用 `rs.next()`，游标位于哪里？',
      options: ['第一行', '第一行之前', '最后一行之后', '第二行'],
      answer: 1,
      explanation: '`ResultSet` 刚返回时游标位于第一行之前，因此不能直接 `rs.getString(...)`，必须先调用 `rs.next()` 移动到第一行并确认返回 `true`。'
    },
    {
      id: 'L12-03',
      chapter: 'L12',
      type: 'single',
      difficulty: 1,
      source: '第12讲 §3 课末自测原题',
      prompt: '【课末自测原题】如果一条 `SELECT` 查询没有任何匹配的数据行，第一次调用 `rs.next()` 会返回什么？`while (rs.next())` 的循环体会执行几次？',
      options: [
        '返回 true，循环体执行 1 次并读取 null',
        '返回 false，循环体执行 0 次',
        '抛出 NullPointerException',
        '返回 -1，循环体执行 0 次'
      ],
      answer: 1,
      explanation: '无匹配行时，第一次 `rs.next()` 立即返回 `false`，`while (rs.next())` 循环体一次都不执行。'
    },
    {
      id: 'L12-04',
      chapter: 'L12',
      type: 'single',
      difficulty: 1,
      source: '第12讲 §3 课末自测原题',
      prompt: '【课末自测原题】已知查询返回两行（第 1 行“校园网”，第 2 行“图书馆”）。程序已读完第一行，怎样正确读取第二行的 `name`？',
      options: [
        '直接再次调用 rs.getString("name")，读取后游标会自动下移',
        '先再调用一次 rs.next()，确认返回 true 后再调用 rs.getString("name")',
        '调用 rs.getString("name", 2)',
        '重新执行 stmt.executeQuery(sql)'
      ],
      answer: 1,
      explanation: '`getString(...)` 不会移动游标，必须再次调用 `rs.next()` 把游标移至第二行并得到 `true` 后，再调用 `rs.getString("name")`。'
    },
    {
      id: 'L12-05',
      chapter: 'L12',
      type: 'single',
      difficulty: 1,
      source: '第12讲 §2.1',
      prompt: 'JDBC 程序连接 MySQL 数据库以获取 `Connection` 对象，使用的标准工厂方法是？',
      options: [
        'new Connection(url, user, password)',
        'DriverManager.getConnection(url, user, password)',
        'Statement.connect(url, user, password)',
        'ResultSet.open(url, user, password)'
      ],
      answer: 1,
      explanation: '`Connection` 是接口，通过 `DriverManager.getConnection(url, user, password)` 获取驱动实现类实例。'
    },
    {
      id: 'L12-06',
      chapter: 'L12',
      type: 'single',
      difficulty: 1,
      source: '第12讲 §2.4',
      prompt: '在课件 `MySQLDemo.java` 中，把 `Connection`、`Statement`、`ResultSet` 三个对象都声明在 `try (...)` 括号内的主要目的是？',
      options: [
        '提高 SQL 查询在 MySQL 服务器端的执行速度',
        '利用 try-with-resources 在离开 try 块时自动关闭这三个数据库资源，避免资源泄漏',
        '自动把 SQLException 转换成字符串打印',
        '使 ResultSet 游标自动定位到第一行'
      ],
      answer: 1,
      explanation: '`Connection`、`Statement` 和 `ResultSet` 均实现 `AutoCloseable`，放入 `try-with-resources` 可确保异常或正常退出时按逆序自动释放。'
    },
    {
      id: 'L12-07',
      chapter: 'L12',
      type: 'single',
      difficulty: 2,
      source: '第12讲 §2.5',
      prompt: '在 Windows 终端下运行与 `mysql-connector-j.jar` 位于同一目录的 `MySQLDemo`，正确的运行命令是？',
      options: [
        'java -cp ".:mysql-connector-j.jar" MySQLDemo',
        'java -cp ".;mysql-connector-j.jar" MySQLDemo',
        'javac -cp mysql-connector-j.jar MySQLDemo.class',
        'java MySQLDemo.java mysql-connector-j.jar'
      ],
      answer: 1,
      explanation: 'Windows 的 `-cp` 类路径分隔符为分号 `;`（`.` 表示当前目录），而 Linux/macOS 为冒号 `:`。'
    },
    {
      id: 'L12-08',
      chapter: 'L12',
      type: 'design',
      difficulty: 2,
      source: '第12讲 §2.4',
      prompt: '【JDBC 查询模板实操】已知已定义字符串 `url`、`user`、`password` 和 `sql = "SELECT id, name FROM websites ORDER BY id"`。请写出使用 `try-with-resources` 连接数据库、执行查询并逐行打印 `id` 与 `name` 的核心 Java 代码。',
      starterCode: 'try (/* 在此声明 Connection、Statement、ResultSet */) {\n    // 使用游标循环读取每行的 id 和 name\n}',
      checklist: [
        '使用 `Connection conn = DriverManager.getConnection(url, user, password);` 建立连接',
        '使用 `Statement stmt = conn.createStatement();` 创建语句对象',
        '使用 `ResultSet rs = stmt.executeQuery(sql)` 执行 SELECT 查询',
        '用 `while (rs.next())` 推进游标',
        '在循环内通过 `rs.getInt("id")` 和 `rs.getString("name")` 读取列值并打印'
      ],
      referenceCode: 'try (Connection conn = DriverManager.getConnection(url, user, password);\n     Statement stmt = conn.createStatement();\n     ResultSet rs = stmt.executeQuery(sql)) {\n    while (rs.next()) {\n        System.out.println(rs.getInt("id") + " " + rs.getString("name"));\n    }\n}',
      explanation: '记住 JDBC 查询的完整链条：`DriverManager.getConnection` → `conn.createStatement` → `stmt.executeQuery` → `while (rs.next())` → `rs.getInt / getString`。'
    },

    // ==================== REV 期末综合压轴 (13 题) ====================
    {
      id: 'REV-01',
      chapter: 'REV',
      type: 'code_output',
      difficulty: 2,
      source: 'review-a §30 课末自测原题',
      prompt: '【review-a 原题】写出下面三行输出的结果（用 `/` 或换行分隔）：',
      code: 'int n = 23;\nSystem.out.println(n / 5);\nSystem.out.println(n % 5);\nn = n++;\nSystem.out.println(n);',
      expected: ['4\n3\n23', '4 / 3 / 23', '4/3/23', '4 3 23'],
      displayAnswer: '4\n3\n23',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '`23 / 5 = 4`（整型相除向零截断）。',
        '`23 % 5 = 3`。',
        '`n = n++` 先取出旧值 23，再把 `n` 自增为 24，最后赋值把 23 写回 `n`，故第 3 行输出 `23`。'
      ],
      explanation: '记住口诀：“自增赋回同一变量，分别记副作用和最后一次写入，最后一次赋值决定最终值”。'
    },
    {
      id: 'REV-02',
      chapter: 'REV',
      type: 'code_output',
      difficulty: 2,
      source: 'review-a §31 变式题',
      prompt: '【review-a 变式】把上题的 `n = n++` 改为单独的 `n++`，再输出 `++n`，请写出三行输出（用 `/` 或换行分隔）：',
      code: 'int n = 23;\nSystem.out.println(n / 5);\nSystem.out.println(n % 5);\nn++;\nSystem.out.println(++n);',
      expected: ['4\n3\n25', '4 / 3 / 25', '4/3/25', '4 3 25'],
      displayAnswer: '4\n3\n25',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '第 1 行：`23 / 5 = 4`。',
        '第 2 行：`23 % 5 = 3`。',
        '单独 `n++;` 让 `n` 从 23 变为 24。',
        '`++n` 先自增为 25 再交出新值，第 3 行输出 `25`。'
      ],
      explanation: '独立语句 `n++;` 没有把旧值覆盖写回，因此 `n` 真正加 1 变成 24；接着 `++n` 再加 1 并输出 25。'
    },
    {
      id: 'REV-03',
      chapter: 'REV',
      type: 'single',
      difficulty: 2,
      source: 'review-a §23 原题',
      prompt: '【review-a 原题】阅读下列代码，保留 `if (total >= 10) break;` 与去掉该行时，`total` 最终结果分别是？',
      code: 'int total = 0;\nfor (int x : new int[]{4, 2, 9, 6, 3}) {\n    if (x % 2 != 0) continue;\n    total += x;\n    if (total >= 10) break;\n}',
      options: [
        '两种情况都得到 12',
        '有 break 得 12，去掉 break 得 15',
        '两种情况都得到 10',
        '有 break 得 6，去掉 break 得 12'
      ],
      answer: 0,
      explanation: '依次处理 4（total=4）、2（total=6）、9（奇数 continue 跳过）、6（total=12 >= 10）。带 break 此时退出得 12；去掉 break 后继续检查末尾的 3，但 3 是奇数又被 continue 跳过，仍得 12。'
    },
    {
      id: 'REV-04',
      chapter: 'REV',
      type: 'code_output',
      difficulty: 2,
      source: 'review-a §24 变式题',
      prompt: '【review-a 变式】将上题数组末尾的 `3` 改为 `8`，即 `{4, 2, 9, 6, 8}`。请分别写出【带 break】与【去掉 break】两种情况的 `total` 值（用 `,` 或 `/` 分隔）：',
      code: 'int total = 0;\nfor (int x : new int[]{4, 2, 9, 6, 8}) {\n    if (x % 2 != 0) continue;\n    total += x;\n    if (total >= 10) break; // 比较保留与删除此行\n}',
      expected: ['12,20', '12, 20', '12 / 20', '12/20', '12 20'],
      displayAnswer: '12, 20',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        'x=4 → total=4；x=2 → total=6；x=9（奇数跳过）；x=6 → total=12。',
        '保留 break：12 >= 10 立即退出，不再处理 8，结果为 12。',
        '删除 break：继续处理末尾偶数 8，total = 12 + 8 = 20。'
      ],
      explanation: '这是 `review-a §24` 特别点出的考题变式：遇到阅读代码改写题，务必把每个剩余元素重新代入分支检查。'
    },
    {
      id: 'REV-05',
      chapter: 'REV',
      type: 'code_output',
      difficulty: 3,
      source: 'review-a §19 变式题',
      prompt: '【阅读追踪变式】列出变量表，精确写出下面这段循环内异常处理的 6 行输出（用 `/` 或换行分隔）：',
      code: 'int total = 1;\nfor (int divisor : new int[]{2, 0, 5, 0}) {\n    try {\n        total += 10 / divisor;\n    } catch (ArithmeticException e) {\n        System.out.println("skip");\n    } finally {\n        System.out.println(total);\n    }\n}',
      expected: ['6\nskip\n6\n8\nskip\n8', '6 / skip / 6 / 8 / skip / 8', '6/skip/6/8/skip/8'],
      displayAnswer: '6\nskip\n6\n8\nskip\n8',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '第 1 轮（divisor=2）：total = 1 + 5 = 6 → finally 输出 6。',
        '第 2 轮（divisor=0）：除零异常 → catch 输出 skip → finally 输出 6（total 未变）。',
        '第 3 轮（divisor=5）：total = 6 + 2 = 8 → finally 输出 8。',
        '第 4 轮（divisor=0）：除零异常 → catch 输出 skip → finally 输出 8。'
      ],
      explanation: '每次除零都在赋值前跳转进 `catch`，`total` 维持上一轮的值，随后 `finally` 照常打印。'
    },
    {
      id: 'REV-06',
      chapter: 'REV',
      type: 'single',
      difficulty: 2,
      source: 'review-a §32 课末自测原题',
      prompt: '【review-a 原题】已知 `TouchScreen extends Screen` 且重写了无参 `mode()`。对于 `Screen screen = new TouchScreen(); screen.mode();`，怎样判断调用是否合法以及实际执行哪个实现？',
      options: [
        '两步都看声明类型 Screen',
        '两步都看实际类型 TouchScreen',
        '编译时看声明类型 Screen（判断能否调用），运行时看实际类型 TouchScreen（决定执行哪个实现）',
        '编译时看实际类型 TouchScreen，运行时看声明类型 Screen'
      ],
      answer: 2,
      explanation: '多态两步判定黄金法则：编译看左边（声明类型），运行看右边（对象实际类型）。'
    },
    {
      id: 'REV-07',
      chapter: 'REV',
      type: 'single',
      difficulty: 1,
      source: 'review-a §25 原题',
      prompt: '【review-a 原题】编写方法统计数组 `readings` 里“不超过上限 `limit`”的读数个数。每命中一个满足条件的元素时，应执行哪种判断与操作？',
      options: [
        '判断 value < limit，把元素值累加到结果',
        '判断 value <= limit，计数 count 加 1',
        '判断 value <= limit，把计数重置为 0',
        '判断 value >= limit，计数 count 加 1'
      ],
      answer: 1,
      explanation: '“不超过”包含等于，条件用 `<=`；题目要求统计“个数”（计数而非求和），命中时执行 `count++`。'
    },
    {
      id: 'REV-08',
      chapter: 'REV',
      type: 'single',
      difficulty: 1,
      source: 'review-a §36 课末自测原题',
      prompt: '【review-a 原题】某账户类要求余额始终非负（`>= 0`）。怎样约束余额字段的更新最合理？',
      options: [
        '用 private 字段，由构造方法和修改方法在赋值前检查非法值并拒绝',
        '使用 public 字段并在文档里提醒调用者不要赋负数',
        '先写入负数，再通过 if 判断打印警告',
        '把余额字段设为 final 使它永远为 0'
      ],
      answer: 0,
      explanation: '从构造入口到修改入口都在写入字段前校验不变量，拦截非法输入并保留原有合法状态。'
    },
    {
      id: 'REV-09',
      chapter: 'REV',
      type: 'single',
      difficulty: 2,
      source: 'review-a §22',
      prompt: '【review-a 高级编程三合一】“启动新线程”、“把 JDBC 查询游标移到首行”、“建立 TCP 客户端连接”对应的三个常用 API 依次是？',
      options: [
        'Thread.run()、ResultSet.first()、ServerSocket',
        'Thread.start()、ResultSet.next()、Socket',
        'Thread.start()、Statement.executeQuery()、DatagramSocket',
        'Runnable.start()、ResultSet.next()、Socket'
      ],
      answer: 1,
      explanation: '严格对照 `review-a §22` 速查表：启动线程 `Thread.start()`、读取查询首行 `ResultSet.next()`、TCP 客户端连接 `Socket`。'
    },
    {
      id: 'REV-10',
      chapter: 'REV',
      type: 'code_output',
      difficulty: 2,
      source: 'review-a §27–29',
      prompt: '【review-a 综合设计读代码】已知 `Light` 每小时耗电 3 单位，`Fan` 每小时耗电 5 单位。写出下面 `DeviceDemo` 运行后的输出结果：',
      code: 'interface Measured { int usage(); }\nabstract class Device implements Measured {\n    private int hours;\n    Device(int hours) { this.hours = hours; }\n    public int getHours() { return hours; }\n}\nclass Light extends Device {\n    Light(int hours) { super(hours); }\n    public int usage() { return 3 * getHours(); }\n}\nclass Fan extends Device {\n    Fan(int hours) { super(hours); }\n    public int usage() { return 5 * getHours(); }\n}\n// main 中：\nVector<Device> devices = new Vector<>();\ndevices.add(new Light(4));\ndevices.add(new Fan(2));\nint total = 0;\nfor (Device d : devices) total += d.usage();\nSystem.out.println(total);',
      expected: ['22'],
      displayAnswer: '22',
      placeholder: '请输入输出结果（多行可换行或用 / 分隔）',
      trace: [
        '`new Light(4)`：`usage() = 3 * 4 = 12`。',
        '`new Fan(2)`：`usage() = 5 * 2 = 10`。',
        '多态遍历累加：`total = 12 + 10 = 22`。'
      ],
      explanation: '遍历 `Vector<Device>` 时通过声明类型 `Device` 调用 `usage()`，运行时根据实际对象类型分别执行 `Light` 与 `Fan` 的重写实现。'
    },
    {
      id: 'REV-11',
      chapter: 'REV',
      type: 'design',
      difficulty: 2,
      source: 'review-a §26 方法设计题',
      prompt: '【设计题 1 · 按条件计数】编写静态方法 `static int countAtMost(int[] readings, int limit)`，统计数组 `readings` 中不超过上限 `limit` 的元素个数。\n写完后请用边界样本 `readings = {2, 4, 5}, limit = 4` 心算验证返回值是否为 `2`。',
      starterCode: 'static int countAtMost(int[] readings, int limit) {\n    // 在此完成方法体\n}',
      checklist: [
        '方法签名正确：`static int countAtMost(int[] readings, int limit)`',
        '初始化计数器 `int count = 0;`',
        '遍历数组中的每个元素 `value`',
        '边界条件使用 `if (value <= limit)`（包含等于上限）并执行 `count++`',
        '循环结束后 `return count;`（代入 `{2, 4, 5}, 4` 命中 2 和 4，返回 2）'
      ],
      referenceCode: 'static int countAtMost(int[] readings, int limit) {\n    int count = 0;\n    for (int value : readings) {\n        if (value <= limit) {\n            count++;\n        }\n    }\n    return count;\n}',
      explanation: '方法设计题得分关键：先写对方法签名和返回类型，再抓准 `<=` 边界和计数累加 `count++`，最后代入边界样例检查。'
    },
    {
      id: 'REV-12',
      chapter: 'REV',
      type: 'design',
      difficulty: 2,
      source: 'review-a §36–37 封装设计题',
      prompt: '【设计题 2 · 余额非负封装】设计 `Account` 类维护账户余额 `balance`（`double`），要求余额永远非负：\n1. 字段私有化；\n2. 提供 `Account(double initialBalance)` 构造、`getBalance()` 和 `setBalance(double newBalance)`；\n3. 遇到负数在赋值前抛出 `IllegalArgumentException` 并保持原余额不变。',
      starterCode: 'class Account {\n    // 定义 private 字段、构造方法和受控修改方法\n}',
      checklist: [
        '声明 `private double balance;` 防止外部直接修改',
        '在 `setBalance(double newBalance)` 中先判断 `if (newBalance < 0) throw new IllegalArgumentException();`',
        '校验通过后才执行 `this.balance = newBalance;`',
        '构造方法 `Account(double initialBalance)` 也校验非负（例如直接调用 `setBalance(initialBalance)`）',
        '提供 `public double getBalance()` 返回当前余额'
      ],
      referenceCode: 'class Account {\n    private double balance;\n\n    public Account(double initialBalance) {\n        setBalance(initialBalance);\n    }\n\n    public void setBalance(double newBalance) {\n        if (newBalance < 0) {\n            throw new IllegalArgumentException("余额不能为负数");\n        }\n        this.balance = newBalance;\n    }\n\n    public double getBalance() {\n        return balance;\n    }\n}',
      explanation: '完整封装必须同时守住“构造”与“修改”两道入口，且必须“先检查、后赋值”，确保异常发生时原对象状态不被污染。'
    },
    {
      id: 'REV-13',
      chapter: 'REV',
      type: 'design',
      difficulty: 3,
      source: 'review-a §27–29 压轴综合设计题',
      prompt: '【设计题 3 · OOP 压轴综合设计】仿照 `DeviceDemo.java` 完整编写一个多态统计程序：\n1. 定义接口 `Measured`，含抽象方法 `int usage()`；\n2. 定义抽象类 `Device implements Measured`，含私有字段 `hours`、构造方法 `Device(int hours)` 及 `getHours()`；\n3. 定义子类 `Light`（每小时用量 3）与 `Fan`（每小时用量 5），均用 `super(hours)` 初始化父类并重写 `public int usage()`；\n4. 定义 `public class DeviceDemo`，在 `main` 中用 `Vector<Device>` 添加 `new Light(4)` 与 `new Fan(2)`，多态遍历求和并输出 `22`。',
      starterCode: 'import java.util.Vector;\n\ninterface Measured {\n    // ...\n}\n\nabstract class Device implements Measured {\n    // ...\n}\n\nclass Light extends Device {\n    // ...\n}\n\nclass Fan extends Device {\n    // ...\n}\n\npublic class DeviceDemo {\n    public static void main(String[] args) {\n        // 创建 Vector<Device>，添加对象，多态遍历求和并输出\n    }\n}',
      checklist: [
        '接口 `Measured` 声明 `int usage();`（无方法体）',
        '抽象类 `Device` 声明 `implements Measured`，含 `private int hours`、构造 `Device(int hours)` 和 `getHours()`',
        '`Light` 和 `Fan` 均 `extends Device`，构造方法首行写 `super(hours);`',
        '两个子类均以 `public int usage()`（注意必须写 `public`！）分别返回 `3 * getHours()` 和 `5 * getHours()`',
        '`DeviceDemo.main` 创建 `Vector<Device>`，添加 `new Light(4)` 和 `new Fan(2)`，遍历调用 `device.usage()` 累加并打印 `22`'
      ],
      referenceCode: 'import java.util.Vector;\n\ninterface Measured {\n    int usage();\n}\n\nabstract class Device implements Measured {\n    private int hours;\n    Device(int hours) {\n        this.hours = hours;\n    }\n    public int getHours() {\n        return hours;\n    }\n}\n\nclass Light extends Device {\n    Light(int hours) {\n        super(hours);\n    }\n    @Override\n    public int usage() {\n        return 3 * getHours();\n    }\n}\n\nclass Fan extends Device {\n    Fan(int hours) {\n        super(hours);\n    }\n    @Override\n    public int usage() {\n        return 5 * getHours();\n    }\n}\n\npublic class DeviceDemo {\n    public static void main(String[] args) {\n        Vector<Device> devices = new Vector<>();\n        devices.add(new Light(4));\n        devices.add(new Fan(2));\n        int total = 0;\n        for (Device device : devices) {\n            total += device.usage();\n        }\n        System.out.println(total); // 22\n    }\n}',
      explanation: '这道压轴大题串起了接口、抽象类、封装、`super(...)` 构造链、重写 `public` 权限要求、`Vector<父类>` 与运行期多态六大核心考点，考前务必做到能独立完整默写！'
    }
  ];

  window.JAVA_REVIEW_DATA.questions.push(...qs);
})();
