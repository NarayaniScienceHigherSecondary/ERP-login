// admin_seating.js

function renderAdminSeating() {
    window.currentAdminView = 'seating';
    
    return `
    <div>
        <div class="flex justify-between items-center mb-6">
            <h2 class="text-2xl font-bold text-gray-800 dark:text-white">Exam Seating Arrangement</h2>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8 border border-gray-100 dark:border-gray-700">
            <h3 class="text-xl font-bold mb-4 text-gray-800 dark:text-white border-b pb-2">Generate New Arrangement</h3>
            <form id="seatingSetupForm" onsubmit="handleSeatingSetupSubmit(event)">
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div>
                        <label class="block text-sm font-medium mb-1">Exam Type</label>
                        <select id="seat_examType" class="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 dark:text-white" required>
                            <option value="">Select Exam Type</option>
                            <option value="Annual">Annual Exam</option>
                            <option value="Internal">Internal Exam</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium mb-1">Target Year / Batch</label>
                        <select id="seat_targetYear" class="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 dark:text-white" required>
                            <option value="">Select Year</option>
                            <option value="+2 1st year">+2 1st year</option>
                            <option value="+2 2nd year">+2 2nd year</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium mb-1">Total Exam Halls</label>
                        <input type="number" id="seat_totalHalls" min="1" max="20" class="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 dark:text-white" required placeholder="e.g. 2" oninput="generateHallInputs()">
                    </div>
                    <div>
                        <label class="block text-sm font-medium mb-1">Total Days of Exam</label>
                        <input type="number" id="seat_totalDays" min="1" max="30" class="w-full px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 dark:text-white" required placeholder="e.g. 3" oninput="generateDayInputs()">
                    </div>
                </div>

                <div id="hallsContainer" class="space-y-6 mb-6">
                    <!-- Dynamic Hall Inputs will appear here -->
                </div>
                
                <div id="daysContainer" class="space-y-6 mb-6">
                    <!-- Dynamic Day Inputs will appear here -->
                </div>

                <div id="seatingStyleContainer" class="hidden mb-6 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg border dark:border-gray-600">
                    <div class="mt-2 flex justify-end">
                        <button type="submit" class="px-6 py-2 bg-primary text-white font-bold rounded-lg shadow hover:bg-blue-800 transition">
                            <i class="fas fa-magic mr-2"></i> Generate Sitting Chart
                        </button>
                    </div>
                </div>
            </form>
        </div>

        <div id="seatingResultsContainer" class="hidden">
            <div class="flex justify-between items-center mb-4 print-btn-container">
                <h3 class="text-xl font-bold text-gray-800 dark:text-white">Generated Arrangement</h3>
                <div class="flex space-x-4">
                    <button onclick="printSeatingChart('teacher')" class="px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition">
                        <i class="fas fa-print mr-2"></i> Print Desk Chart
                    </button>
                    <button onclick="printSeatingChart('student')" class="px-4 py-2 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 transition">
                        <i class="fas fa-print mr-2"></i> Print Notice Board
                    </button>
                </div>
            </div>
            
            <div id="missingRollNumbersWarning" class="hidden mb-4 p-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 rounded-lg shadow">
                <p class="font-bold"><i class="fas fa-exclamation-triangle mr-2"></i>Warning: Students Missing Roll Numbers</p>
                <p class="text-sm mt-1" id="missingRollNumbersText"></p>
            </div>
            
            <div id="seatingCharts" class="space-y-8">
                <!-- Teacher Charts will render here -->
            </div>
            
            <div id="seatingChartsStudent" class="space-y-8 mt-12">
                <!-- Student Notice Board Charts will render here -->
            </div>
        </div>
    </div>
    `;
}

window.generateHallInputs = () => {
    const totalHalls = parseInt(document.getElementById('seat_totalHalls').value) || 0;
    const container = document.getElementById('hallsContainer');
    const styleContainer = document.getElementById('seatingStyleContainer');
    
    container.innerHTML = '';
    
    if (totalHalls > 0) {
        styleContainer.classList.remove('hidden');
        
        for (let i = 1; i <= totalHalls; i++) {
            container.innerHTML += `
                <div class="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700">
                    <h4 class="font-bold text-gray-700 dark:text-gray-300 mb-3">Room / Hall ${i}</h4>
                    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label class="block text-xs font-medium mb-1">Room Name (e.g. Hall 1)</label>
                            <input type="text" id="hall_name_${i}" required class="w-full px-3 py-1.5 rounded border dark:bg-gray-700 dark:border-gray-600" value="Room ${i}">
                        </div>
                        <div>
                            <label class="block text-xs font-medium mb-1">Total Rows</label>
                            <input type="number" id="hall_benches_${i}" min="1" required class="w-full px-3 py-1.5 rounded border dark:bg-gray-700 dark:border-gray-600" placeholder="e.g. 20" oninput="calculateHallCapacity(${i})">
                        </div>
                        <div>
                            <label class="block text-xs font-medium mb-1">Total Columns</label>
                            <input type="number" id="hall_studentsPerBench_${i}" min="1" required class="w-full px-3 py-1.5 rounded border dark:bg-gray-700 dark:border-gray-600" placeholder="e.g. 2" oninput="calculateHallCapacity(${i})">
                        </div>
                        <div>
                            <label class="block text-xs font-medium mb-1">Total Capacity</label>
                            <input type="number" id="hall_capacity_${i}" readonly class="w-full px-3 py-1.5 rounded border bg-gray-200 text-gray-700 dark:bg-gray-800 font-bold" value="0">
                        </div>
                    </div>
                </div>
            `;
        }
    } else {
        styleContainer.classList.add('hidden');
    }
};

window.generateDayInputs = () => {
    const totalDays = parseInt(document.getElementById('seat_totalDays').value) || 0;
    const container = document.getElementById('daysContainer');
    const styleContainer = document.getElementById('seatingStyleContainer');
    
    container.innerHTML = '';
    
    if (totalDays > 0) {
        styleContainer.classList.remove('hidden');
        
        for (let i = 1; i <= totalDays; i++) {
            container.innerHTML += `
                <div class="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700">
                    <h4 class="font-bold text-gray-700 dark:text-gray-300 mb-3 text-lg border-b pb-2">Exam Day ${i}</h4>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label class="block text-xs font-medium mb-1">Date</label>
                            <input type="date" id="day_date_${i}" required class="w-full px-3 py-1.5 rounded border dark:bg-gray-700 dark:border-gray-600">
                        </div>
                        <div>
                            <label class="block text-xs font-medium mb-1">Subject</label>
                            <input type="text" id="day_subject_${i}" required class="w-full px-3 py-1.5 rounded border dark:bg-gray-700 dark:border-gray-600" placeholder="e.g. Mathematics">
                        </div>
                        <div>
                            <label class="block text-xs font-medium mb-1">Seating Pattern</label>
                            <select id="day_style_${i}" required class="w-full px-3 py-1.5 rounded border dark:bg-gray-700 dark:border-gray-600">
                                <option value="horizontal">Horizontal (Row by Row)</option>
                                <option value="vertical">Vertical (Column by Column)</option>
                                <option value="zigzag">Zigzag Pattern</option>
                                <option value="backtofront">Back-to-Front Pattern</option>
                                <option value="edgetocenter">Edge-to-Center Pattern</option>
                            </select>
                        </div>
                    </div>
                </div>
            `;
        }
    } else {
        styleContainer.classList.add('hidden');
    }
};

window.calculateHallCapacity = (index) => {
    const benches = parseInt(document.getElementById(`hall_benches_${index}`).value) || 0;
    const perBench = parseInt(document.getElementById(`hall_studentsPerBench_${index}`).value) || 0;
    document.getElementById(`hall_capacity_${index}`).value = benches * perBench;
};

// Seating state to print later
let currentSeatingData = null;

window.handleSeatingSetupSubmit = (e) => {
    e.preventDefault();
    
    const examType = document.getElementById('seat_examType').value;
    const targetYear = document.getElementById('seat_targetYear').value;
    const totalHalls = parseInt(document.getElementById('seat_totalHalls').value);
    const totalDays = parseInt(document.getElementById('seat_totalDays').value);
    
    if (!totalDays || totalDays < 1) {
        showToast('Please enter total days of exam.', true);
        return;
    }
    
    const halls = [];
    let totalGlobalCapacity = 0;
    
    for (let i = 1; i <= totalHalls; i++) {
        const name = document.getElementById(`hall_name_${i}`).value;
        const benches = parseInt(document.getElementById(`hall_benches_${i}`).value);
        const perBench = parseInt(document.getElementById(`hall_studentsPerBench_${i}`).value);
        const capacity = benches * perBench;
        
        totalGlobalCapacity += capacity;
        halls.push({ name, benches, perBench, capacity });
    }
    
    // Get students
    const allStudents = DB.getStudents().filter(s => s.year === targetYear);
    
    // Check if we have enough capacity
    if (totalGlobalCapacity < allStudents.length) {
        showToast(`Error: Total capacity (${totalGlobalCapacity}) is less than total students (${allStudents.length})`, true);
        return;
    }
    
    // Sort students by Council Roll Number
    const validStudents = [];
    const missingRollStudents = [];
    
    allStudents.forEach(s => {
        // Use councilRollNo for 2nd year, rollNo for 1st year (or fallback)
        const rollToUse = targetYear === '+2 2nd year' ? s.councilRollNo : s.rollNo;
        if (rollToUse && rollToUse.trim() !== '') {
            validStudents.push({ ...s, sortRoll: rollToUse });
        } else {
            missingRollStudents.push(s);
        }
    });
    
    // Sort alpha-numerically
    validStudents.sort((a, b) => {
        return a.sortRoll.localeCompare(b.sortRoll, undefined, { numeric: true, sensitivity: 'base' });
    });
    
    if (missingRollStudents.length > 0) {
        const missingWarning = document.getElementById('missingRollNumbersWarning');
        const missingText = document.getElementById('missingRollNumbersText');
        missingWarning.classList.remove('hidden');
        missingText.textContent = `${missingRollStudents.length} student(s) skipped due to missing Roll Numbers: ${missingRollStudents.map(s => s.name).join(', ')}`;
    } else {
        document.getElementById('missingRollNumbersWarning').classList.add('hidden');
    }
    
    // Generate Layout for multiple days
    const multiDayData = [];
    let currentDayStudents = [...validStudents];
    
    for (let day = 1; day <= totalDays; day++) {
        const date = document.getElementById(`day_date_${day}`).value;
        const subject = document.getElementById(`day_subject_${day}`).value;
        const style = document.getElementById(`day_style_${day}`).value;
        
        // For day > 1, rotate students by capacity of the first hall so they shift to the next hall
        if (day > 1 && halls.length > 0) {
            const shiftAmount = halls[0].capacity;
            if (shiftAmount < currentDayStudents.length) {
                const shiftedPart = currentDayStudents.splice(0, shiftAmount);
                currentDayStudents = currentDayStudents.concat(shiftedPart);
            }
        }
        
        const generatedLayout = generateLayout(currentDayStudents, halls, style);
        
        multiDayData.push({
            dayNumber: day,
            date,
            subject,
            style,
            layout: generatedLayout
        });
    }
    
    currentSeatingData = {
        examType,
        targetYear,
        halls,
        days: multiDayData
    };
    
    renderSeatingChartUI();
};

function generateLayout(students, halls, style) {
    let studentIndex = 0;
    const layout = []; // Array of rooms
    
    for (let h = 0; h < halls.length; h++) {
        const hall = halls[h];
        const roomLayout = []; // Array of benches
        
        for (let b = 0; b < hall.benches; b++) {
            roomLayout.push(new Array(hall.perBench).fill(null));
        }
        
        if (style === 'horizontal') {
            // Fill bench by bench
            for (let b = 0; b < hall.benches; b++) {
                for (let s = 0; s < hall.perBench; s++) {
                    if (studentIndex < students.length) {
                        roomLayout[b][s] = students[studentIndex++];
                    }
                }
            }
        } else if (style === 'vertical') {
            // Fill column by column (1st seat of every bench, then 2nd seat of every bench)
            for (let col = 0; col < hall.perBench; col++) {
                for (let bench = 0; bench < hall.benches; bench++) {
                    if (studentIndex < students.length) {
                        roomLayout[bench][col] = students[studentIndex++];
                    }
                }
            }
        } else if (style === 'zigzag') {
            // Zigzag Pattern: Fill bench by bench, but alternate directions
            for (let b = 0; b < hall.benches; b++) {
                if (b % 2 === 0) {
                    // Even row (0, 2, 4): Left to Right
                    for (let s = 0; s < hall.perBench; s++) {
                        if (studentIndex < students.length) {
                            roomLayout[b][s] = students[studentIndex++];
                        }
                    }
                } else {
                    // Odd row (1, 3, 5): Right to Left
                    for (let s = hall.perBench - 1; s >= 0; s--) {
                        if (studentIndex < students.length) {
                            roomLayout[b][s] = students[studentIndex++];
                        }
                    }
                }
            }
        } else if (style === 'backtofront') {
            // Back-to-Front Pattern: Fill from the last bench to the first bench
            for (let b = hall.benches - 1; b >= 0; b--) {
                for (let s = 0; s < hall.perBench; s++) {
                    if (studentIndex < students.length) {
                        roomLayout[b][s] = students[studentIndex++];
                    }
                }
            }
        } else if (style === 'edgetocenter') {
            // Edge-to-Center Pattern: Outer benches first, then towards the center
            let rowIndices = [];
            let front = 0;
            let back = hall.benches - 1;
            while (front <= back) {
                rowIndices.push(front);
                if (front !== back) {
                    rowIndices.push(back);
                }
                front++;
                back--;
            }
            
            for (let i = 0; i < rowIndices.length; i++) {
                let b = rowIndices[i];
                for (let s = 0; s < hall.perBench; s++) {
                    if (studentIndex < students.length) {
                        roomLayout[b][s] = students[studentIndex++];
                    }
                }
            }
        }
        
        layout.push({
            hallName: hall.name,
            benches: roomLayout
        });
        
        if (studentIndex >= students.length) break;
    }
    
    return layout;
}

function renderSeatingChartUI() {
    const container = document.getElementById('seatingCharts');
    const studentContainer = document.getElementById('seatingChartsStudent');
    const resultsWrapper = document.getElementById('seatingResultsContainer');
    
    if (!currentSeatingData) return;
    
    let html = '';
    let studentHtml = '';
    
    currentSeatingData.days.forEach(dayInfo => {
        const formattedDate = dayInfo.date ? new Date(dayInfo.date).toLocaleDateString() : 'N/A';
        
        dayInfo.layout.forEach(room => {
            // --- TEACHER DESK CHART ---
            html += `
                <div class="seating-print-page bg-white p-8 rounded-xl shadow border dark:border-gray-700 text-black mb-8 overflow-x-auto custom-scrollbar">
                    <div class="text-center mb-6 border-b-2 border-gray-800 pb-4">
                        <h2 class="text-3xl font-bold uppercase text-black">${currentSeatingData.examType} Exam - Day ${dayInfo.dayNumber}</h2>
                        <h3 class="text-xl font-bold mt-1 text-black">Subject: ${dayInfo.subject} | Date: ${formattedDate}</h3>
                        <p class="text-lg font-semibold mt-2 text-black">Target Batch: ${currentSeatingData.targetYear} | Room: ${room.hallName}</p>
                    </div>
                    
                    <div class="w-full flex justify-center mb-6 min-w-[600px]">
                        <div class="px-16 py-2 bg-gray-200 border-2 border-gray-400 font-bold tracking-widest uppercase text-black">Teachers Desk / Board</div>
                    </div>
                    
                    <div class="grid gap-6 justify-center min-w-[600px]" style="grid-template-columns: repeat(${room.benches[0].length > 5 ? Math.min(room.benches[0].length, 8) : room.benches[0].length}, minmax(0, 1fr));">
            `;
            
            const totalCols = room.benches[0].length;
            // Render by columns (A, B, C, etc.)
            for (let colIndex = 0; colIndex < totalCols; colIndex++) {
                const colLetter = String.fromCharCode(65 + colIndex); // 65 is 'A'
                
                html += `
                    <div class="border-2 border-gray-800 rounded p-2 bg-white flex flex-col items-center shadow-sm min-w-[120px]">
                        <div class="text-sm font-bold text-gray-800 mb-2 border-b-2 border-gray-400 w-full text-center pb-1 bg-gray-100">Column ${colLetter}</div>
                        <div class="flex flex-col gap-2 w-full items-center">
                `;
                
                for (let benchIndex = 0; benchIndex < room.benches.length; benchIndex++) {
                    const student = room.benches[benchIndex][colIndex];
                    const rollToPrint = student ? (currentSeatingData.targetYear === '+2 2nd year' ? student.councilRollNo : student.rollNo) : null;
                    
                    if (student) {
                        html += `
                            <div class="text-center border-2 border-gray-300 p-2 bg-blue-50 w-full rounded shadow-sm">
                                <div class="font-bold text-lg text-black">${rollToPrint || 'N/A'}</div>
                                <div class="text-[11px] text-gray-700 truncate w-full mt-1 font-medium" title="${student.name}">${student.name.split(' ')[0]}</div>
                            </div>
                        `;
                    } else {
                        html += `
                            <div class="text-center border-2 border-dashed border-gray-300 p-2 bg-gray-50 w-full rounded text-gray-400">
                                <div class="font-bold text-lg text-gray-400">---</div>
                                <div class="text-[11px]">Empty</div>
                            </div>
                        `;
                    }
                }
                
                html += `
                        </div>
                    </div>
                `;
            }
            
            html += `
                    </div>
                </div>
            `;
            
            // --- STUDENT NOTICE BOARD CHART ---
            studentHtml += `
                <div class="seating-print-page bg-white p-8 rounded-xl shadow border dark:border-gray-700 text-black mb-8 overflow-x-auto custom-scrollbar">
                    <div class="text-center mb-6 border-b-2 border-gray-800 pb-4">
                        <h2 class="text-3xl font-bold uppercase text-black">Notice Board - ${currentSeatingData.examType} - Day ${dayInfo.dayNumber}</h2>
                        <h3 class="text-xl font-bold mt-1 text-black">Subject: ${dayInfo.subject} | Date: ${formattedDate}</h3>
                        <p class="text-lg font-semibold mt-2 text-black">Target Batch: ${currentSeatingData.targetYear} | Room: ${room.hallName}</p>
                    </div>
                    
                    <div class="grid gap-6 justify-center min-w-[600px]" style="grid-template-columns: repeat(${totalCols > 5 ? Math.min(totalCols, 8) : totalCols}, minmax(0, 1fr));">
            `;
            
            // Render the student notice board as a visual column grid showing ONLY Roll Numbers
            for (let colIndex = 0; colIndex < totalCols; colIndex++) {
                const colLetter = String.fromCharCode(65 + colIndex);
                
                studentHtml += `
                    <div class="border-2 border-gray-800 rounded p-2 bg-white flex flex-col items-center shadow-sm min-w-[120px]">
                        <div class="text-sm font-bold text-gray-800 mb-2 border-b-2 border-gray-400 w-full text-center pb-1 bg-gray-100">Column ${colLetter}</div>
                        <div class="flex flex-col gap-2 w-full items-center">
                `;
                
                for (let benchIndex = 0; benchIndex < room.benches.length; benchIndex++) {
                    const student = room.benches[benchIndex][colIndex];
                    const rollToPrint = student ? (currentSeatingData.targetYear === '+2 2nd year' ? student.councilRollNo : student.rollNo) : null;
                    
                    if (student) {
                        studentHtml += `
                            <div class="text-center border-2 border-gray-400 p-2 bg-blue-50 w-full rounded shadow-sm min-h-[40px] flex items-center justify-center">
                                <div class="font-bold text-xl text-black">${rollToPrint || 'N/A'}</div>
                            </div>
                        `;
                    } else {
                        studentHtml += `
                            <div class="text-center border-2 border-dashed border-gray-300 p-2 bg-gray-50 w-full rounded min-h-[40px] flex items-center justify-center">
                                <div class="font-bold text-lg text-gray-400">---</div>
                            </div>
                        `;
                    }
                }
                
                studentHtml += `
                        </div>
                    </div>
                `;
            }
            
            studentHtml += `
                    </div>
                </div>
            `;
        });
    });
    
    container.innerHTML = html;
    studentContainer.innerHTML = studentHtml;
    resultsWrapper.classList.remove('hidden');
}

window.printSeatingChart = (mode = 'teacher') => {
    // We add a global class to body based on print mode
    document.body.classList.add('printing-mode', mode === 'teacher' ? 'print-teacher' : 'print-student');

    // Create persistent style if not exists
    if (!document.getElementById('seating-print-style')) {
        const style = document.createElement('style');
        style.id = 'seating-print-style';
        style.innerHTML = `
            @media print {
                @page { size: landscape; margin: 10mm; }
                body.printing-mode { background: white !important; color: black !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; padding: 0 !important; margin: 0 !important; }
                
                /* Hide everything by default in print mode */
                body.printing-mode * { visibility: hidden; }
                
                /* Show the print area based on mode */
                body.print-teacher #seatingCharts, body.print-teacher #seatingCharts * { visibility: visible; }
                body.print-student #seatingChartsStudent, body.print-student #seatingChartsStudent * { visibility: visible; }
                
                body.print-teacher #seatingCharts { position: absolute; left: 0; top: 0; width: 100%; }
                body.print-student #seatingChartsStudent { position: absolute; left: 0; top: 0; width: 100%; }
                
                .seating-print-page { box-shadow: none !important; border: none !important; page-break-after: always; padding: 0 !important; margin-bottom: 0 !important; }
                .seating-print-page:last-child { page-break-after: auto; }
                
                /* Hide UI elements inside charts that we don't want printed if any */
                .print-btn-container { display: none !important; }
            }
        `;
        document.head.appendChild(style);
    }
    
    window.print();
    
    // Clean up classes after print dialog (or immediately, which works in modern browsers for CSS visibility based printing)
    setTimeout(() => {
        document.body.classList.remove('printing-mode', 'print-teacher', 'print-student');
    }, 1000);
};
