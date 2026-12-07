# Module 1 — Database System Concepts (Demo Notes)

> **Demonstration material.** Sample notes written to show how the portal previews Markdown.

## Why a DBMS?

A file-based system stores data in separate files, which leads to **redundancy**, **inconsistency** and difficulty sharing data. A **database management system (DBMS)** manages a shared collection of related data and gives controlled access to it.

## Main advantages

* Reduced redundancy and better consistency
* Data sharing and security control
* Integrity constraints
* Backup and recovery support

## Three-schema architecture

1. **External level**: what each user group sees (views).
2. **Conceptual level**: the logical structure of the whole database.
3. **Internal level**: how data is physically stored.

**Data independence** means a change at one level need not force a change at the level above it.

## Quick check

* Give two problems of file-based systems that a DBMS solves.
* What is the difference between logical and physical data independence?
