package cl.gamego.cliente.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "clientes")
public class Cliente {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String nombre;
    @Column(unique = true)
    private String email;
    /** Hash BCrypt. Nunca se devuelve en las respuestas JSON. */
    @JsonIgnore
    private String passwordHash;
    private LocalDateTime creadoEn;
    /** Se guarda como texto ("CLIENTE" / "ADMIN"). Si no se indica, la cuenta es CLIENTE. */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private Rol rol = Rol.CLIENTE;
}
