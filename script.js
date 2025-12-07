// State Management
let queueState = {
    Teller: 0,
    CS: 0
};

let currentTicket = {
    type: '',
    number: '',
    serviceName: ''
};

// Initialize or load state (optional: local storage could be added here for persistence)

function selectService(serviceType) {
    // Increment Queue Number
    queueState[serviceType]++;

    // Format Number (e.g., T-001, C-005)
    const prefix = serviceType === 'Teller' ? 'T' : 'C';
    const number = String(queueState[serviceType]).padStart(3, '0');
    const formattedNumber = `${prefix}-${number}`;
    const serviceName = serviceType === 'Teller' ? 'Teller' : 'Customer Service';

    // Update Current Ticket State
    currentTicket = {
        type: serviceType,
        number: formattedNumber,
        serviceName: serviceName,
        timestamp: new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'medium' })
    };

    // Update UI
    document.getElementById('queueNumberDisplay').innerText = formattedNumber;
    document.getElementById('serviceTypeDisplay').innerText = serviceName;

    // Update Timestamp in Modal (Create element if not exists)
    let timestampDisplay = document.getElementById('timestampDisplay');
    if (!timestampDisplay) {
        timestampDisplay = document.createElement('p');
        timestampDisplay.id = 'timestampDisplay';
        document.querySelector('.modal-header').appendChild(timestampDisplay);
    }
    timestampDisplay.innerText = currentTicket.timestamp;

    // Reset Buttons
    document.getElementById('btnGenerateQR').style.display = 'flex';
    document.getElementById('btnDownloadPDF').style.display = 'none';

    // Clear previous QR
    document.getElementById('qrcode').innerHTML = '';

    // Show Modal
    const modal = document.getElementById('ticketModal');
    modal.classList.remove('hidden');
}

function generateQRForTicket() {
    // Generate QR Code with detailed info
    const qrData = `Nomor: ${currentTicket.number}\nLayanan: ${currentTicket.serviceName}\nWaktu: ${currentTicket.timestamp}`;
    generateQRCode(qrData);

    // Switch buttons
    document.getElementById('btnGenerateQR').style.display = 'none';
    document.getElementById('btnDownloadPDF').style.display = 'flex';
}


function closeModal() {
    const modal = document.getElementById('ticketModal');
    modal.classList.add('hidden');
}

// Close modal when clicking outside
window.onclick = function (event) {
    const modal = document.getElementById('ticketModal');
    if (event.target == modal) {
        closeModal();
    }
}

function generateQRCode(text) {
    const qrContainer = document.getElementById('qrcode');
    qrContainer.innerHTML = ''; // Clear previous

    console.log("Generating QR Code for:", text);

    try {
        new QRCode(qrContainer, {
            text: text,
            width: 128,
            height: 128,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });
        console.log("QR Code generated successfully");
    } catch (e) {
        console.error("Error generating QR Code:", e);
        alert("Gagal membuat QR Code. Pastikan koneksi internet aktif untuk memuat library.");
    }
}

function printTicket() {
    // Simple print simulation
    window.print();
    // In a real kiosk, this would send data to a thermal printer
    alert('Sedang mencetak nomor antrian ' + currentTicket.number + '...');
}

async function downloadPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [80, 120] // Mobile screen friendly / Thermal paper sizeish
    });

    // Get QR Code Data URL
    const qrCanvas = document.querySelector('#qrcode canvas');
    let qrDataUrl = '';
    if (qrCanvas) {
        qrDataUrl = qrCanvas.toDataURL('image/png');
    } else {
        // Fallback if canvas not ready (img tag from qrcode.js)
        const qrImg = document.querySelector('#qrcode img');
        if (qrImg) qrDataUrl = qrImg.src;
    }

    // Styling PDF
    doc.setFillColor(10, 37, 64); // Primary Color
    doc.rect(0, 0, 80, 20, 'F'); // Header Bar

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Bank Nusantara", 40, 12, { align: "center" });

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Nomor Antrian Anda:", 40, 35, { align: "center" });

    doc.setFontSize(28);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(10, 37, 64);
    doc.text(currentTicket.number, 40, 48, { align: "center" });

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(currentTicket.serviceName, 40, 58, { align: "center" });

    // Add QR Code
    if (qrDataUrl) {
        doc.addImage(qrDataUrl, 'PNG', 20, 65, 40, 40);
    }

    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text(currentTicket.timestamp, 40, 110, { align: "center" });

    // Save
    doc.save(`Antrian-${currentTicket.number}.pdf`);
}
