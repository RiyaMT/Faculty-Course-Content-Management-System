/* Demonstration program: sum and average of an array. */
#include <stdio.h>

int main(void) {
    int marks[5] = {72, 85, 90, 64, 78};
    int sum = 0;

    for (int i = 0; i < 5; i++) {
        sum += marks[i];
    }

    printf("Sum = %d\n", sum);
    printf("Average = %.2f\n", sum / 5.0);
    return 0;
}
