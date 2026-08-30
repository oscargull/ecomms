package com.amazin.app.transaction.invoice.service;

import com.amazin.app.transaction.purchase.dto.CheckoutRequest;
import com.amazin.app.transaction.purchase.model.PurchaseEntity;
import com.amazin.app.transaction.purchase.model.PurchaseItemEntity;
import com.amazin.app.transaction.invoice.model.InvoiceEntity;
import com.amazin.app.transaction.invoice.model.InvoiceLineEntity;
import com.amazin.app.transaction.invoice.repository.InvoiceLineRepository;
import com.amazin.app.transaction.invoice.repository.InvoiceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final InvoiceLineRepository invoiceLineRepository;

    /**
     * Genera una invoice y sus líneas a partir de una purchase confirmada.
     * Se invoca justo después de persistir la purchase y sus items para
     * ensure que la información económica queda congelada en la invoice.
     */
    @Transactional
    public InvoiceEntity generateInvoice(PurchaseEntity purchase,
                                        List<PurchaseItemEntity> items,
                                        CheckoutRequest request) {
        if (purchase == null) {
            throw new IllegalArgumentException("No se puede generate la invoice sin una purchase válida");
        }
        log.debug("Generando invoice para purchase {}", purchase.getPurchaseId());

        InvoiceEntity invoice = new InvoiceEntity();
        invoice.setPurchase(purchase);
        invoice.setNumber(buildNumberInvoice(purchase.getPurchaseId()));
        invoice.setIssueDate(LocalDateTime.now());
        invoice.setPaymentMethod(purchase.getPaymentMethod());
        invoice.setSubtotal(calculateSubtotal(items));
        invoice.setDeliveryCost(purchase.getDeliveryCost());
        invoice.setTotal(purchase.getTotalPrice());
        invoice.setBillingAddress(purchase.getDeliveryAddress());
        invoice.setNotes(request.getNotes());
        invoice.setContactName(purchase.getContactName());
        invoice.setContactEmail(purchase.getContactEmail());
        invoice.setContactPhone(purchase.getContactPhone());

        InvoiceEntity savedInvoice = invoiceRepository.save(invoice);

        List<InvoiceLineEntity> lines = items.stream()
                .map(item -> buildLine(savedInvoice, item))
                .collect(Collectors.toList());

        invoiceLineRepository.saveAll(lines);
        savedInvoice.setLines(lines);

        return savedInvoice;
    }

    private BigDecimal calculateSubtotal(List<PurchaseItemEntity> items) {
        return items.stream()
                .map(PurchaseItemEntity::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    /**
     * Se genera un número legible que combina la date y el id de purchase
     * para simplificar la trazabilidad entre invoice y order.
     */
    private String buildNumberInvoice(Long purchaseId) {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss", Locale.ROOT));
        long reference = purchaseId != null ? purchaseId : 0L;
        return String.format(Locale.ROOT, "FAC-%s-%04d", timestamp, reference);
    }

    private InvoiceLineEntity buildLine(InvoiceEntity invoice, PurchaseItemEntity item) {
        InvoiceLineEntity line = new InvoiceLineEntity();
        line.setInvoice(invoice);
        line.setProduct(item.getProduct());
        line.setBusiness(item.getBusiness());
        line.setDescription(item.getProduct().getTitle());
        line.setQuantity(item.getQuantity());
        line.setUnitPrice(item.getUnitPrice());
        line.setSubtotal(item.getSubtotal());
        return line;
    }
}


