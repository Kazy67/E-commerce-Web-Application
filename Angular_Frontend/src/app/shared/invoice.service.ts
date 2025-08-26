import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import { OrderItem } from '../pages/myPages/customer/payment-page.component';
import { AuthServiceService } from '../myservices/auth/auth-service.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import * as QRCode from 'qrcode'

export interface InvoiceData {
  orderId: string;
  orderDate: string;
  estimatedDeliveryDate: string;
  transactionId: string;
  userName: string;
  address: string;
  totalAmount: string;
  orderItems: OrderItem[];
}

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {

  constructor(private http: HttpClient, private authService: AuthServiceService) { }

  baseUrl: string = 'https://localhost:7087/Customer';

  private invoiceData: InvoiceData | undefined;

 private getAuthorizationHeaders() {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  private loadInvoiceData(orderId: string): Observable<InvoiceData> {
    const headers = this.getAuthorizationHeaders();
    return this.http.get<InvoiceData>(`${this.baseUrl}/get-order-invoice?orderId=${orderId}`, { headers });
  }



   downloadInvoice(orderId: string): void {
       this.loadInvoiceData(orderId).subscribe({
        next: async (invoice) => {
           await this.generatePdf(invoice);
        },
        error: (err) => {
          console.error('Error downloading invoice', err);
        }
       });
    } 

    private async generatePdf(invoice: InvoiceData): Promise<void> {
       const doc = new jsPDF();

        doc.setFontSize(20);
        doc.setFont('helvetica', 'bold');
        doc.text('ARCA SIPARIS INVOICE', 20, 30);

        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text(`Invoice Date: ${invoice.orderDate}`, 20, 60);
        doc.text(`OrderId: #${invoice.orderId}`, 20, 70);
        doc.text(`Transaction ID: ${invoice.transactionId}`, 20, 80);

        doc.setFont('helvetica', 'bold');
        doc.text(`Bill To: `, 20, 100);

        doc.setFont('helvetica', 'normal');
        doc.text(`${invoice.userName}`, 37, 100);

        doc.setFont('helvetica', 'bold');
        doc.text('Shipping Address:', 20, 110);

        doc.setFont('helvetica', 'normal');
        const address = invoice.address.split('\n');
        let yPos = 110;
        address.forEach((line) => {
            doc.text(line, 60, yPos);
            yPos += 10;
        });

        yPos += 20;
        doc.setFont('helvetica', 'bold');
        doc.text('Product Name', 20, yPos);
        doc.text('Qty', 120, yPos);
        doc.text('Unit Price', 140, yPos);
        doc.text('Total', 170, yPos);

        // Draw line under header
        doc.line(20, yPos + 5, 190, yPos + 5);
        yPos += 15;

        // Order Items
        doc.setFont('helvetica', 'normal');
        let subtotal = 0;

        invoice?.orderItems.forEach((item) => {
            const productName = item.productName.length > 30 ? item.productName.substring(0, 30) + '...' : item.productName;

            doc.text(productName, 20, yPos);
            doc.text(item.quantity.toString(), 120, yPos);
            doc.text(`$${item.unitPrice.toFixed(2)}`, 140, yPos);
            doc.text(`$${item.totalPrice.toFixed(2)}`, 170, yPos);

            if (item.color || item.size) {
                let colorName = this.getColorName(item.color);
                yPos += 8;
                doc.setFontSize(10);
                doc.setTextColor(100);
                let details = [];
                if (item.color) details.push(`Color: ${colorName}`);
                if (item.size) details.push(`Size: ${item.size}`);
                doc.text(details.join(', '), 25, yPos);
                doc.setFontSize(12);
                doc.setTextColor(0);
            }

            subtotal += item.totalPrice;
            yPos += 15;
        });

        // Total Section
        yPos += 10;
        doc.line(120, yPos, 190, yPos);
        yPos += 10;

        doc.setFont('helvetica', 'bold');
        doc.text('Total Amount:', 120, yPos);
        doc.text(`$${invoice.totalAmount}`, 170, yPos);

        // Estimated Delivery
        yPos += 10;
        doc.text(`Estimated Delivery: ${invoice.estimatedDeliveryDate}`, 20, yPos);

        try {
          const qrData = {
            header: "ARCA SIPARIS - Original Payment",
            date: invoice.orderDate,
            transactionId: invoice.transactionId,
            orderId: invoice.orderId,
            amount: invoice.totalAmount,
          }

          const qrText = JSON.stringify(qrData);

          const qrCodeDataUrl = await QRCode.toDataURL(qrText, {
            width: 100,
            margin: 1,
            color: {
              dark: '#000000',
              light: '#FFFFFF'
            }
          });

          const qrSize = 30;
          const qrX = 210 - qrSize - 10;
          const qrY = 297 - qrSize - 20;

          doc.addImage(qrCodeDataUrl, 'PNG', qrX, qrY, qrSize, qrSize);

          doc.setFontSize(8);
          doc.setTextColor(100);
          doc.text('Scan for payment verification', qrX - 5, qrY + qrSize + 5);

        } catch (error) {
          console.error('Error generating QR code', error);
        }

        // Save the PDF
        doc.save(`Invoice-${invoice.orderId}.pdf`);
    }

     getColorName(hexColor: string): string {
        if (!hexColor) return '';

        // Remove # if present and convert to lowercase
        const hex = hexColor.replace('#', '').toLowerCase();

        // Convert hex to RGB
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);

        // Define color ranges
        const colors = [
            { name: 'Black', r: 0, g: 0, b: 0 },
            { name: 'White', r: 255, g: 255, b: 255 },
            { name: 'Red', r: 255, g: 0, b: 0 },
            { name: 'Green', r: 0, g: 255, b: 0 },
            { name: 'Blue', r: 0, g: 0, b: 255 },
            { name: 'Yellow', r: 255, g: 255, b: 0 },
            { name: 'Purple', r: 128, g: 0, b: 128 },
            { name: 'Orange', r: 255, g: 165, b: 0 },
            { name: 'Pink', r: 255, g: 192, b: 203 },
            { name: 'Brown', r: 165, g: 42, b: 42 },
            { name: 'Gray', r: 128, g: 128, b: 128 },
            { name: 'Navy', r: 0, g: 0, b: 128 },
            { name: 'Teal', r: 0, g: 128, b: 128 },
            { name: 'Lime', r: 0, g: 255, b: 0 },
            { name: 'Maroon', r: 128, g: 0, b: 0 }
        ];

        // Find the closest color
        let minDistance = Infinity;
        let closestColor = 'Unknown';

        colors.forEach((color) => {
            // Calculate Euclidean distance
            const distance = Math.sqrt(Math.pow(r - color.r, 2) + Math.pow(g - color.g, 2) + Math.pow(b - color.b, 2));

            if (distance < minDistance) {
                minDistance = distance;
                closestColor = color.name;
            }
        });

        return closestColor;
    }

}
