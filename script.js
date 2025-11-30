// ========== Initialization =========
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    populateUniversities();
    populateSpecializations();
    populateContractsTable();
    populateFilterDropdowns();
}

// ========== Navigation ==========
function showSection(sectionId) {
    // إخفاء جميع الأقسام
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => section.classList.remove('active'));
    
    // إظهار القسم المحدد
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // تحديث حالة القائمة
    const navLinks = document.querySelectorAll('.nav-menu a');
    navLinks.forEach(link => link.classList.remove('active'));
    event.target.classList.add('active');
}

// ========== Universities Section ==========
function populateUniversities() {
    const grid = document.getElementById('universitiesGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    universitiesData.forEach(uni => {
        const card = document.createElement('div');
        card.className = 'university-card';
        card.onclick = () => showUniversityDetails(uni.name);
        
        card.innerHTML = `
            <h3>${uni.name}</h3>
            <div class="university-stats">
                <div>
                    <span class="uni-contract-count">${uni.contracts}</span>
                    <span class="uni-label">عقد</span>
                </div>
                <button class="btn-details">عرض التفاصيل</button>
            </div>
        `;
        
        grid.appendChild(card);
    });
}

function filterUniversities() {
    const searchTerm = document.getElementById('universitySearch').value.toLowerCase();
    const cards = document.querySelectorAll('.university-card');
    
    cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        if (text.includes(searchTerm)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

function showUniversityDetails(universityName) {
    const contracts = filterByUniversity(universityName);
    
    const modal = document.getElementById('universityModal');
    const title = document.getElementById('universityModalTitle');
    const content = document.getElementById('universityModalContent');
    
    title.textContent = universityName;
    
    let html = `
        <div class="contract-details">
            <div class="detail-row">
                <span class="detail-label">إجمالي العقود:</span>
                <span class="detail-value">${contracts.length} عقد</span>
            </div>
        </div>
        
        <h4 style="margin-top: 30px; margin-bottom: 15px;">قائمة العقود</h4>
        <div class="table-container">
            <table class="contracts-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>البرنامج</th>
                        <th>الدرجة العلمية</th>
                        <th>الإدارة المختصة</th>
                        <th>نسبة الإنجاز</th>
                        <th>تاريخ الانتهاء</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    contracts.forEach((contract, index) => {
        const progressNum = getProgressNumber(contract.progress);
        const progressClass = `progress-${progressNum}`;
        
        html += `
            <tr onclick="showContractDetails(${contractsData.indexOf(contract)})">
                <td>${index + 1}</td>
                <td>${contract.program}</td>
                <td>${contract.degree}</td>
                <td style="font-size: 11px;">${contract.department}</td>
                <td><span class="progress-badge ${progressClass}">${contract.progress || 'غير محدد'}</span></td>
                <td>${contract.endDate}</td>
            </tr>
        `;
    });
    
    html += `
                </tbody>
            </table>
        </div>
    `;
    
    content.innerHTML = html;
    modal.style.display = 'block';
}

// ========== Departments Section ==========
function showDepartmentContracts(departmentName) {
    const contracts = filterByDepartment(departmentName);
    
    const modal = document.getElementById('departmentModal');
    const title = document.getElementById('departmentModalTitle');
    const content = document.getElementById('departmentModalContent');
    
    title.textContent = departmentName;
    
    // تجميع العقود حسب الجامعة
    const byUniversity = {};
    contracts.forEach(contract => {
        if (!byUniversity[contract.university]) {
            byUniversity[contract.university] = [];
        }
        byUniversity[contract.university].push(contract);
    });
    
    let html = `
        <div class="contract-details">
            <div class="detail-row">
                <span class="detail-label">إجمالي العقود:</span>
                <span class="detail-value">${contracts.length} عقد</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">عدد الجامعات:</span>
                <span class="detail-value">${Object.keys(byUniversity).length} جامعة</span>
            </div>
        </div>
        
        <h4 style="margin-top: 30px; margin-bottom: 15px;">توزيع العقود حسب الجامعات</h4>
    `;
    
    Object.keys(byUniversity).sort((a, b) => byUniversity[b].length - byUniversity[a].length).forEach(uni => {
        html += `
            <div class="university-summary" style="background: #f8f9fa; padding: 15px; margin-bottom: 15px; border-radius: 8px; border-right: 4px solid #2a5298;">
                <h5 style="margin-bottom: 10px;">${uni} <span style="color: #2a5298; font-weight: bold;">(${byUniversity[uni].length} عقد)</span></h5>
                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 10px; margin-top: 10px;">
        `;
        
        byUniversity[uni].forEach(contract => {
            html += `<div style="font-size: 13px; padding: 8px; background: white; border-radius: 4px;">• ${contract.program} (${contract.degree})</div>`;
        });
        
        html += `
                </div>
            </div>
        `;
    });
    
    content.innerHTML = html;
    modal.style.display = 'block';
}

// ========== Specializations Section ==========
function populateSpecializations() {
    populateSpecCategory('engineering', specializationsData.engineering);
    populateSpecCategory('health', specializationsData.health);
    populateSpecCategory('humanities', specializationsData.humanities);
    populateSpecCategory('islamic', specializationsData.islamic);
    populateSpecCategory('science', specializationsData.science);
}

function populateSpecCategory(categoryId, specs) {
    const container = document.getElementById(`${categoryId}-specs`);
    if (!container) return;
    
    container.innerHTML = '';
    
    specs.forEach(spec => {
        const specItem = document.createElement('div');
        specItem.className = 'spec-item';
        specItem.onclick = () => showSpecializationContracts(spec.name);
        
        specItem.innerHTML = `
            <div class="spec-name">${spec.name}</div>
            <div class="spec-contracts">${spec.count} عقد</div>
        `;
        
        container.appendChild(specItem);
    });
}

function toggleSpecCategory(categoryId) {
    const list = document.getElementById(`${categoryId}-specs`);
    if (list.classList.contains('active')) {
        list.classList.remove('active');
    } else {
        // إغلاق جميع الفئات الأخرى
        document.querySelectorAll('.spec-list').forEach(l => l.classList.remove('active'));
        list.classList.add('active');
    }
}

function showSpecializationContracts(specializationName) {
    const contracts = getContractsByProgram(specializationName);
    
    const modal = document.getElementById('specializationModal');
    const title = document.getElementById('specializationModalTitle');
    const content = document.getElementById('specializationModalContent');
    
    title.textContent = `تخصص: ${specializationName}`;
    
    let html = `
        <div class="contract-details">
            <div class="detail-row">
                <span class="detail-label">إجمالي العقود:</span>
                <span class="detail-value">${contracts.length} عقد</span>
            </div>
        </div>
        
        <h4 style="margin-top: 30px; margin-bottom: 15px;">تفاصيل العقود</h4>
        <div class="table-container">
            <table class="contracts-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>الجامعة</th>
                        <th>البرنامج</th>
                        <th>الدرجة</th>
                        <th>بداية العقد</th>
                        <th>نهاية العقد</th>
                        <th>الإجراءات</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    contracts.forEach((contract, index) => {
        html += `
            <tr>
                <td>${index + 1}</td>
                <td>${contract.university}</td>
                <td>${contract.program}</td>
                <td>${contract.degree}</td>
                <td>${contract.startDate}</td>
                <td>${contract.endDate}</td>
                <td><button class="btn-view" onclick="showContractDetails(${contractsData.indexOf(contract)})">عرض</button></td>
            </tr>
        `;
    });
    
    html += `
                </tbody>
            </table>
        </div>
    `;
    
    content.innerHTML = html;
    modal.style.display = 'block';
}

// ========== Timeline Section ==========
function showTimelineContracts(period) {
    const contracts = filterByPeriod(period);
    
    const modal = document.getElementById('timelineModal');
    const title = document.getElementById('timelineModalTitle');
    const content = document.getElementById('timelineModalContent');
    
    const periodNames = {
        '2025-h1': 'النصف الأول 2025 (يناير - يونيو)',
        '2025-h2': 'النصف الثاني 2025 (يوليو - ديسمبر)',
        '2026': 'عام 2026 وما بعد'
    };
    
    title.textContent = periodNames[period];
    
    // تجميع حسب الجامعة
    const byUniversity = {};
    contracts.forEach(contract => {
        if (!byUniversity[contract.university]) {
            byUniversity[contract.university] = [];
        }
        byUniversity[contract.university].push(contract);
    });
    
    let html = `
        <div class="contract-details">
            <div class="detail-row">
                <span class="detail-label">إجمالي العقود:</span>
                <span class="detail-value">${contracts.length} عقد</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">عدد الجامعات:</span>
                <span class="detail-value">${Object.keys(byUniversity).length} جامعة</span>
            </div>
        </div>
        
        <h4 style="margin-top: 30px; margin-bottom: 15px;">توزيع العقود حسب الجامعات</h4>
        <div style="max-height: 500px; overflow-y: auto;">
    `;
    
    Object.keys(byUniversity).sort((a, b) => byUniversity[b].length - byUniversity[a].length).forEach(uni => {
        html += `
            <div style="background: #f8f9fa; padding: 12px; margin-bottom: 10px; border-radius: 6px; border-right: 3px solid #2a5298;">
                <strong>${uni}</strong>: ${byUniversity[uni].length} عقد
            </div>
        `;
    });
    
    html += `</div>`;
    
    content.innerHTML = html;
    modal.style.display = 'block';
}

// ========== Contracts Table ==========
function populateContractsTable() {
    const tbody = document.getElementById('contractsTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    contractsData.forEach((contract, index) => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${contract.university}</td>
            <td>${contract.program}</td>
            <td>${contract.degree}</td>
            <td style="font-size: 11px;">${contract.department}</td>
            <td>${contract.startDate}</td>
            <td>${contract.endDate}</td>
            <td><span class="progress-badge progress-${getProgressNumber(contract.progress)}">${contract.progress || 'غير محدد'}</span></td>
            <td><button class="btn-view" onclick="showContractDetails(${index})">عرض</button></td>
        `;
    });
}

function populateFilterDropdowns() {
    const uniSelect = document.getElementById('filterUniversity');
    if (uniSelect) {
        uniSelect.innerHTML = '<option value="">جميع الجامعات</option>';
        universitiesData.forEach(uni => {
            const option = document.createElement('option');
            option.value = uni.name;
            option.textContent = uni.name;
            uniSelect.appendChild(option);
        });
    }
}

function filterContracts() {
    const searchTerm = document.getElementById('contractSearch').value.toLowerCase();
    const university = document.getElementById('filterUniversity').value;
    const department = document.getElementById('filterDepartment').value;
    const degree = document.getElementById('filterDegree').value;
    
    let filteredContracts = contractsData;
    
    if (searchTerm) {
        filteredContracts = searchContracts(searchTerm);
    }
    
    if (university) {
        filteredContracts = filteredContracts.filter(c => c.university === university);
    }
    
    if (department) {
        filteredContracts = filteredContracts.filter(c => c.department === department);
    }
    
    if (degree) {
        filteredContracts = filteredContracts.filter(c => c.degree === degree);
    }
    
    // إعادة ملء الجدول بالنتائج المفلترة
    const tbody = document.getElementById('contractsTableBody');
    tbody.innerHTML = '';
    
    filteredContracts.forEach((contract, index) => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${contract.university}</td>
            <td>${contract.program}</td>
            <td>${contract.degree}</td>
            <td style="font-size: 11px;">${contract.department}</td>
            <td>${contract.startDate}</td>
            <td>${contract.endDate}</td>
            <td><span class="progress-badge progress-${getProgressNumber(contract.progress)}">${contract.progress || 'غير محدد'}</span></td>
            <td><button class="btn-view" onclick="showContractDetails(${contractsData.indexOf(contract)})">عرض</button></td>
        `;
    });
}

function showContractDetails(index) {
    const contract = contractsData[index];
    
    const modal = document.getElementById('contractModal');
    const title = document.getElementById('contractModalTitle');
    const content = document.getElementById('contractModalContent');
    
    title.textContent = `تفاصيل العقد: ${contract.program}`;
    
    const getStatusBadge = (status) => {
        if (!status) return '<span class="status-badge status-not-delivered">غير محدد</span>';
        if (status.includes('متأخر')) return `<span class="status-badge status-late">${status}</span>`;
        if (status.includes('تم')) return `<span class="status-badge status-on-time">${status}</span>`;
        if (status.includes('لم')) return `<span class="status-badge status-not-delivered">${status}</span>`;
        return `<span class="status-badge status-scheduled">${status}</span>`;
    };
    
    content.innerHTML = `
        <div class="contract-details">
            <h4 style="margin-bottom: 20px; color: #2a5298;">معلومات أساسية</h4>
            
            <div class="detail-row">
                <span class="detail-label">الجامعة / الكلية:</span>
                <span class="detail-value">${contract.university}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">اسم البرنامج:</span>
                <span class="detail-value">${contract.program}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">الدرجة العلمية:</span>
                <span class="detail-value">${contract.degree}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">الإدارة المختصة:</span>
                <span class="detail-value">${contract.department}</span>
            </div>
            
            <h4 style="margin-top: 30px; margin-bottom: 20px; color: #2a5298;">معلومات العقد</h4>
            
            <div class="detail-row">
                <span class="detail-label">حالة العقد:</span>
                <span class="detail-value">${contract.contractStatus}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">بداية سريان العقد:</span>
                <span class="detail-value">${contract.startDate}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">انتهاء سريان العقد:</span>
                <span class="detail-value">${contract.endDate}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">نسبة الإنجاز:</span>
                <span class="detail-value"><span class="progress-badge progress-${getProgressNumber(contract.progress)}">${contract.progress || 'غير محدد'}</span></span>
            </div>
            
            <h4 style="margin-top: 30px; margin-bottom: 20px; color: #2a5298;">حالة الوثائق</h4>
            
            <div class="detail-row">
                <span class="detail-label">حالة استلام الوثائق:</span>
                <span class="detail-value">${getStatusBadge(contract.docReceiptStatus)}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">تاريخ استلام الوثائق:</span>
                <span class="detail-value">${contract.docReceiptDate || 'غير محدد'}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">حالة الوثائق المحدثة:</span>
                <span class="detail-value">${getStatusBadge(contract.updatedDocStatus)}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">تاريخ الوثائق المحدثة:</span>
                <span class="detail-value">${contract.updatedDocDate || 'غير محدد'}</span>
            </div>
            
            <h4 style="margin-top: 30px; margin-bottom: 20px; color: #2a5298;">مواعيد الزيارات</h4>
            
            <div class="detail-row">
                <span class="detail-label">تاريخ زيارة التحقق:</span>
                <span class="detail-value">${contract.verificationDate || 'غير محدد'}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">حالة جدولة زيارة المراجعين:</span>
                <span class="detail-value">${getStatusBadge(contract.reviewVisitSchedule)}</span>
            </div>
            
            <div class="detail-row">
                <span class="detail-label">تاريخ زيارة المراجعين:</span>
                <span class="detail-value">${contract.reviewVisitDate || 'غير محدد'}</span>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
}

// ========== Modal Functions ==========
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// إغلاق النافذة عند الضغط خارجها
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
}

// ========== Print Function ==========
function printPage() {
    window.print();
}

// ========== Export Functions ==========
function exportToExcel() {
    // يمكن إضافة وظيفة التصدير إلى Excel هنا
    alert('جاري تجهيز ملف Excel...');
}

function exportToPDF() {
    // يمكن إضافة وظيفة التصدير إلى PDF هنا
    alert('جاري تجهيز ملف PDF...');
}