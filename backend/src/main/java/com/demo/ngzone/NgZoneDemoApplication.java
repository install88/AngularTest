package com.demo.ngzone;

import com.demo.ngzone.entity.Employee;
import com.demo.ngzone.repository.EmployeeRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.time.LocalDate;

@SpringBootApplication
public class NgZoneDemoApplication {
    
    public static void main(String[] args) {
        SpringApplication.run(NgZoneDemoApplication.class, args);
    }
    
    @Bean
    public CommandLineRunner loadData(EmployeeRepository repository) {
        return (args) -> {
            repository.save(new Employee("Alice", 50000.0, LocalDate.of(1990, 1, 1)));
            repository.save(new Employee("Bob", 60000.0, LocalDate.of(1988, 5, 15)));
            repository.save(new Employee("Charlie", 55000.0, LocalDate.of(1992, 9, 30)));
            repository.save(new Employee("Diana", 52000.0, LocalDate.of(1995, 3, 20)));
            repository.save(new Employee("Eve", 58000.0, LocalDate.of(1991, 11, 8)));
            
            System.out.println("===================================");
            System.out.println("Sample employee data loaded successfully!");
            System.out.println("Total employees: " + repository.count());
            System.out.println("===================================");
        };
    }
}
