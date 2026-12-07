// Demonstration program: inheritance and method overriding.
class Animal {
    protected String name;

    Animal(String name) {
        this.name = name;
    }

    void speak() {
        System.out.println(name + " makes a sound.");
    }
}

class Dog extends Animal {
    Dog(String name) {
        super(name);
    }

    @Override
    void speak() {
        System.out.println(name + " barks.");
    }
}

public class InheritanceDemo {
    public static void main(String[] args) {
        Animal a = new Dog("Tommy");   // runtime polymorphism
        a.speak();                     // prints: Tommy barks.
    }
}
