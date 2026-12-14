package com.smartjobportal.config;

import com.smartjobportal.entity.Role;
import com.smartjobportal.entity.SkillQuestion;
import com.smartjobportal.entity.User;
import com.smartjobportal.repository.SkillQuestionRepository;
import com.smartjobportal.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final SkillQuestionRepository skillQuestionRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
        SkillQuestionRepository skillQuestionRepository,
        UserRepository userRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.skillQuestionRepository = skillQuestionRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedAdminUser();
        seedSkillQuestions();
    }

    private void seedAdminUser() {
        String adminEmail = "admin@smartjobportal.com";
        if (userRepository.existsByEmail(adminEmail)) {
            return;
        }
        User admin = new User();
        admin.setFullName("Portal Administrator");
        admin.setPhone("9000000000");
        admin.setEmail(adminEmail);
        admin.setPasswordHash(passwordEncoder.encode("Admin@1234"));
        admin.setRole(Role.ADMIN);
        admin.setExperienceYears(0);
        userRepository.save(admin);
    }

    private void seedSkillQuestions() {
        if (skillQuestionRepository.count() > 0) {
            return;
        }

        List<SkillQuestion> questions = List.of(
            // Java (5)
            new SkillQuestion("java",
                "Which keyword prevents a Java class from being subclassed?",
                "static", "final", "abstract", "sealed", "B"),
            new SkillQuestion("java",
                "Which collection guarantees insertion order and allows duplicate elements?",
                "HashSet", "TreeSet", "ArrayList", "HashMap", "C"),
            new SkillQuestion("java",
                "What is the default value of a boolean instance variable in a Java class?",
                "true", "false", "null", "0", "B"),
            new SkillQuestion("java",
                "Which Java 21+ feature enables lightweight, JVM-managed threads for high-throughput concurrency?",
                "ForkJoinPool", "Virtual Threads", "CompletableFuture", "Parallel Streams", "B"),
            new SkillQuestion("java",
                "Which interface must a class implement to be used in a try-with-resources block?",
                "Serializable", "Cloneable", "AutoCloseable", "Iterable", "C"),

            // Spring Boot (5)
            new SkillQuestion("spring boot",
                "Which annotation combines @Configuration, @EnableAutoConfiguration, and @ComponentScan?",
                "@SpringBootApplication", "@RestController", "@EnableWebMvc", "@Component", "A"),
            new SkillQuestion("spring boot",
                "Which HTTP status code is typically returned by @ResponseStatus(HttpStatus.CREATED)?",
                "200", "201", "204", "400", "B"),
            new SkillQuestion("spring boot",
                "In Spring Data JPA, which annotation defines a custom JPQL or native SQL query on a repository method?",
                "@Select", "@Query", "@Named", "@Sql", "B"),
            new SkillQuestion("spring boot",
                "Which Spring Security annotation enables method-level role checks like @PreAuthorize?",
                "@EnableWebSecurity", "@EnableMethodSecurity", "@SecuredEndpoints", "@EnableAuth", "B"),
            new SkillQuestion("spring boot",
                "Where does Spring Boot look by default for externalized configuration properties?",
                "config.xml", "application.properties", "settings.json", "boot.ini", "B"),

            // SQL (5)
            new SkillQuestion("sql",
                "Which SQL clause filters groups created by a GROUP BY clause?",
                "WHERE", "HAVING", "ORDER BY", "DISTINCT", "B"),
            new SkillQuestion("sql",
                "Which JOIN returns all rows from the left table and matched rows from the right table?",
                "INNER JOIN", "RIGHT JOIN", "LEFT JOIN", "CROSS JOIN", "C"),
            new SkillQuestion("sql",
                "Which constraint ensures all values in a column are different and can include at most one NULL in PostgreSQL?",
                "PRIMARY KEY", "FOREIGN KEY", "UNIQUE", "CHECK", "C"),
            new SkillQuestion("sql",
                "Which aggregate function counts non-NULL values in a column?",
                "SUM()", "COUNT()", "TOTAL()", "AVG()", "B"),
            new SkillQuestion("sql",
                "Which SQL command removes a table and all its data and structure permanently?",
                "DELETE TABLE", "TRUNCATE TABLE", "DROP TABLE", "REMOVE TABLE", "C"),

            // React (5)
            new SkillQuestion("react",
                "Which React hook is used to manage local state in a functional component?",
                "useEffect", "useState", "useRef", "useMemo", "B"),
            new SkillQuestion("react",
                "What prop should be provided to list items rendered with .map() for efficient reconciliation?",
                "id", "index", "key", "ref", "C"),
            new SkillQuestion("react",
                "When does a useEffect hook with an empty dependency array [] run?",
                "On every render", "Only once after initial mount", "Before unmount only", "Never", "B"),
            new SkillQuestion("react",
                "Which hook accesses a value provided by a React Context?",
                "useContext", "useReducer", "useCallback", "useLayoutEffect", "A"),
            new SkillQuestion("react",
                "In React, data flows primarily in which direction?",
                "Bidirectional", "Bottom-up", "Top-down (parent to child)", "Random", "C"),

            // JavaScript (5)
            new SkillQuestion("javascript",
                "Which operator checks both value and type equality without type coercion?",
                "==", "===", "!=", "=", "B"),
            new SkillQuestion("javascript",
                "What does Array.prototype.map() return?",
                "The mutated original array", "A new array of the same length", "A single reduced value", "undefined", "B"),
            new SkillQuestion("javascript",
                "Which keyword declares a block-scoped variable that cannot be reassigned?",
                "var", "let", "const", "static", "C"),
            new SkillQuestion("javascript",
                "What does an async function always return?",
                "A callback", "A Promise", "An Observable", "A Generator", "B"),
            new SkillQuestion("javascript",
                "Which method converts a JavaScript object into a JSON string?",
                "JSON.parse()", "JSON.stringify()", "JSON.serialize()", "Object.toJSON()", "B"),

            // Python (5)
            new SkillQuestion("python",
                "Which built-in data type in Python is immutable?",
                "list", "dict", "set", "tuple", "D"),
            new SkillQuestion("python",
                "Which keyword is used to define a function in Python?",
                "function", "func", "def", "lambda", "C"),
            new SkillQuestion("python",
                "What does len({'a': 1, 'b': 2}) return?",
                "1", "2", "4", "Error", "B"),
            new SkillQuestion("python",
                "Which statement is used to handle exceptions in Python?",
                "try / catch", "try / except", "do / catch", "handle / error", "B"),
            new SkillQuestion("python",
                "What is the output of [x * 2 for x in range(3)]?",
                "[0, 2, 4]", "[2, 4, 6]", "[0, 1, 2]", "[1, 2, 3]", "A")
        );

        skillQuestionRepository.saveAll(questions);
    }
}
