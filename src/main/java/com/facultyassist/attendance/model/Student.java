package com.facultyassist.attendance.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * JPA entity representing a student.
 */
@Entity
@Table(name = "students")
public class Student {

    @Id
    private int uid;

    @Column(nullable = false, length = 100)
    private String name;

    /**
     * Default constructor.
     */
    public Student() {
    }

    /**
     * Constructs a student model.
     *
     * @param uid  student UID
     * @param name student name
     */
    public Student(int uid, String name) {
        this.uid = uid;
        this.name = name;
    }

    /**
     * Returns UID.
     *
     * @return student UID
     */
    public int getUid() {
        return uid;
    }

    /**
     * Sets UID.
     *
     * @param uid student UID
     */
    public void setUid(int uid) {
        this.uid = uid;
    }

    /**
     * Returns name.
     *
     * @return student name
     */
    public String getName() {
        return name;
    }

    /**
     * Sets name.
     *
     * @param name student name
     */
    public void setName(String name) {
        this.name = name;
    }

    @Override
    public String toString() {
        return "Student{" +
            "uid=" + uid +
            ", name='" + name + '\'' +
            '}';
    }
}
