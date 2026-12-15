package com.ecomms.app.transaction.invoice.repository;

import com.ecomms.app.transaction.invoice.model.InvoiceLineEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface InvoiceLineRepository extends JpaRepository<InvoiceLineEntity, Long> {
}


