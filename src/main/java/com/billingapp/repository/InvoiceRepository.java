package com.billingapp.repository;

import com.billingapp.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    @org.springframework.data.jpa.repository.Query(value = "SELECT DATE(date_time) as date, SUM(grand_total) as total FROM invoices GROUP BY DATE(date_time) ORDER BY date DESC LIMIT 7", nativeQuery = true)
    java.util.List<Object[]> findLast7DaysSales();

    @org.springframework.data.jpa.repository.Query("SELECT item.product.category, SUM(item.totalPrice) FROM Invoice i JOIN i.items item GROUP BY item.product.category")
    java.util.List<Object[]> findSalesByCategory();

    @org.springframework.data.jpa.repository.Query("SELECT SUM(i.taxAmount) FROM Invoice i")
    Double getTotalTaxCollected();

    @org.springframework.data.jpa.repository.Query("SELECT SUM((item.unitPrice - p.costPrice) * item.quantity) FROM Invoice i JOIN i.items item JOIN item.product p")
    Double getTotalProfit();
}
