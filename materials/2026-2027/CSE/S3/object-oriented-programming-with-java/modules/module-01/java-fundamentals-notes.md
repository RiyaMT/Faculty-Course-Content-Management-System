# Module 1 — Java Fundamentals (Demo Notes)

> **Demonstration material.** Sample notes written to show how the portal previews Markdown.

## JDK, JRE and JVM

* **JVM** runs Java bytecode.
* **JRE** = JVM + standard libraries.
* **JDK** = JRE + development tools such as the compiler `javac`.

## Write once, run anywhere

Java source (`.java`) is compiled to **bytecode** (`.class`). Any machine with a JVM can run that bytecode.

## Your first program

```java
public class Hello {
    public static void main(String[] args) {
        System.out.println("Hello, Java!");
    }
}
```

Compile and run:

```
javac Hello.java
java Hello
```

## Quick check

* Why must the file name match the `public` class name?
* What does each word in `public static void main` mean?
