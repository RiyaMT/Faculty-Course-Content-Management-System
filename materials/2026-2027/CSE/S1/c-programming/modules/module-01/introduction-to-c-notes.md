# Module 1 — Introduction to Problem Solving and C (Demo Notes)

> **Demonstration material.** Sample notes written to show how the portal previews Markdown.

## Problem solving first

Before writing code, describe the solution step by step:

1. Understand the problem and list the inputs and outputs.
2. Write an **algorithm** (a finite sequence of clear steps).
3. Draw a **flowchart** if it helps you see the flow.
4. Translate the algorithm into a program.
5. Test with several inputs, including unusual ones.

## Structure of a C program

```c
#include <stdio.h>      /* header: declares printf */

int main(void) {        /* every program starts at main */
    printf("Hello!\n");
    return 0;           /* 0 means success */
}
```

## From source code to a running program

* **Preprocessing** handles lines that start with `#`.
* **Compilation** turns C source into object code.
* **Linking** joins object code with library code.
* **Execution** runs the final program.

## Quick check

* What is the difference between an algorithm and a program?
* Why does `main` return `0`?
