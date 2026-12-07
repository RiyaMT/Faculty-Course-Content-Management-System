# Module 4 — Normalization Summary (Demo)

> **Demonstration material.** A short revision sheet, not official notes.

Normal forms in brief:

* **1NF**: every attribute holds a single (atomic) value; no repeating groups.
* **2NF**: in 1NF, and no non-key attribute depends on only *part* of a composite key.
* **3NF**: in 2NF, and no non-key attribute depends on another non-key attribute (no transitive dependency).
* **BCNF**: for every non-trivial dependency X → Y, X is a superkey.

## Worked idea

If `student_id → student_name` and the table is keyed by `(student_id, course_id)`, then `student_name` depends on only part of the key. Move it to its own `student` table to reach 2NF.
