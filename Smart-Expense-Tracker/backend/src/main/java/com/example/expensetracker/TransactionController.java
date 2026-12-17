package com.example.expensetracker;

import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class TransactionController {
    private final TransactionRepository repository;

    public TransactionController(TransactionRepository repository) {
        this.repository = repository;
    }

    private List<Transaction> forMonth(String month) {
        YearMonth ym = (month == null || month.isBlank())
            ? YearMonth.now() : YearMonth.parse(month);
        return repository.findByTransactionDateBetweenOrderByTransactionDateDesc(
            ym.atDay(1), ym.atEndOfMonth());
    }

    @GetMapping("/transactions")
    public List<Transaction> getTransactions(@RequestParam(required = false) String month) {
        return forMonth(month);
    }

    @PostMapping("/transactions")
    @ResponseStatus(HttpStatus.CREATED)
    public Transaction addTransaction(@Valid @RequestBody Transaction transaction) {
        String type = transaction.getType().toUpperCase();
        if (!type.equals("INCOME") && !type.equals("EXPENSE")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Type must be INCOME or EXPENSE");
        }
        transaction.setType(type);
        return repository.save(transaction);
    }

    @DeleteMapping("/transactions/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTransaction(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Transaction not found");
        }
        repository.deleteById(id);
    }

    @GetMapping("/summary")
    public Map<String, BigDecimal> getSummary(@RequestParam(required = false) String month) {
        List<Transaction> items = forMonth(month);
        BigDecimal income = items.stream().filter(t -> t.getType().equals("INCOME"))
            .map(Transaction::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal expenses = items.stream().filter(t -> t.getType().equals("EXPENSE"))
            .map(Transaction::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        Map<String, BigDecimal> result = new LinkedHashMap<>();
        result.put("income", income);
        result.put("expenses", expenses);
        result.put("balance", income.subtract(expenses));
        return result;
    }
}
