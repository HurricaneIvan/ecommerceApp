package com.app.ecom.models;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/* Default or no-args constructor is mandatory for the JPA. Needed to create instances of the entity class
during the retrieval of data from the database. Without the no args constructor JPA
will not be able to instantiate or create any instances of entity objects
*/
@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity(name = "user_table") // An entity represents a table in a relational DB
public class User {
    /*
    Every instance of an entity created corresponds to a row in the table.
    */
    @Id // used to identify the primary key
    @GeneratedValue(strategy = GenerationType.IDENTITY) // used to generate unique ids
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private UserRole role = UserRole.CUSTOMER;

    @OneToOne(cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "address_id", referencedColumnName = "id")
    private Address address;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
