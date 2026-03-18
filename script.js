const DONORS_COLLECTION = 'donors';

function waitForFirebase() {
    return new Promise((resolve) => {
        if (typeof db !== 'undefined' && db) {
            resolve();
        } else {
            const checkFirebase = setInterval(() => {
                if (typeof db !== 'undefined' && db) {
                    clearInterval(checkFirebase);
                    resolve();
                }
            }, 100);
            setTimeout(() => clearInterval(checkFirebase), 5000);
        }
    });
}

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('donorForm');
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
    }
    
    const donorResults = document.getElementById('donorResults');
    if (donorResults) {
        displayAllDonors();
    }

    const adminDonorsTable = document.getElementById('adminDonorsTable');
    if (adminDonorsTable) {
        displayAdminDonors();
        updateStats();
    }

    const donorModal = document.getElementById('donorModal');
    if (donorModal) {
        window.addEventListener('click', function(e) {
            if (e.target === donorModal) {
                closeDonorModal();
            }
        });
    }

    setupMobileMenu();
});

function setupMobileMenu() {
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', function() {
            navLinks.classList.toggle('active');
        });

        const navItems = navLinks.querySelectorAll('a');
        navItems.forEach(item => {
            item.addEventListener('click', function() {
                navLinks.classList.remove('active');
            });
        });

        document.addEventListener('click', function(e) {
            if (!e.target.closest('.nav-container')) {
                navLinks.classList.remove('active');
            }
        });
    }
}

async function handleFormSubmit(e) {
    e.preventDefault();
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    
    try {
        console.log("Form submission started");
        
        if (!validateForm()) {
            console.log("Form validation failed");
            return;
        }

        console.log("Waiting for Firebase...");
        await waitForFirebase();
        console.log("Firebase ready");

        submitBtn.disabled = true;
        submitBtn.textContent = 'Registering...';

        const currentDate = new Date();
        const formData = {
            '01_fullName': document.getElementById('fullName').value,
            '02_age': document.getElementById('age').value,
            '03_gender': document.getElementById('gender').value,
            '04_bloodGroup': document.getElementById('bloodGroup').value,
            '05_weight': document.getElementById('weight').value,
            '06_phone': document.getElementById('phone').value,
            '07_email': document.getElementById('email').value,
            '08_address': document.getElementById('address').value,
            '09_state': document.getElementById('state').value,
            '10_district': document.getElementById('district').value,
            '11_city': document.getElementById('city').value,
            '12_pincode': document.getElementById('pincode').value,
            '13_availability': document.getElementById('availability').checked,
            '14_registrationDate': currentDate.toLocaleDateString('en-IN'),
            '15_registrationTime': currentDate.toLocaleTimeString('en-IN'),
            '16_timestamp': currentDate
        };

        console.log("Saving donor data:", formData);
        const saved = await saveDonor(formData);
        
        if (saved) {
            console.log("Donor saved successfully");
            showSuccessMessage('Registration successful! Thank you for joining DYFI Blood Donor Network.');
            document.getElementById('donorForm').reset();
            submitBtn.textContent = 'Register';
            submitBtn.disabled = false;
        } else {
            console.log("Donor save failed");
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    } catch (error) {
        console.error("Form submission error:", error);
        showErrorMessage('An error occurred. Please check the console and try again.');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

function validateForm() {
    console.log("Validating form...");
    
    const fullName = document.getElementById('fullName').value.trim();
    const age = document.getElementById('age').value;
    const gender = document.getElementById('gender').value;
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const bloodGroup = document.getElementById('bloodGroup').value;
    const weight = document.getElementById('weight').value;
    const state = document.getElementById('state').value.trim();
    const district = document.getElementById('district').value.trim();
    const city = document.getElementById('city').value.trim();
    const pincode = document.getElementById('pincode').value.trim();
    const availability = document.getElementById('availability').checked;

    if (!fullName) {
        showErrorMessage('Please enter your full name.');
        return false;
    }

    if (!age) {
        showErrorMessage('Please enter your age.');
        return false;
    }

    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 18 || ageNum > 65) {
        showErrorMessage('Age must be between 18 and 65 years.');
        return false;
    }

    if (!gender) {
        showErrorMessage('Please select your gender.');
        return false;
    }

    if (!bloodGroup) {
        showErrorMessage('Please select your blood group.');
        return false;
    }

    if (!weight) {
        showErrorMessage('Please enter your weight.');
        return false;
    }

    const weightNum = parseInt(weight);
    if (isNaN(weightNum) || weightNum < 45) {
        showErrorMessage('Weight must be at least 45 kg to donate blood.');
        return false;
    }

    if (!phone) {
        showErrorMessage('Please enter your phone number.');
        return false;
    }

    if (phone.length !== 10 || !/^\d{10}$/.test(phone)) {
        showErrorMessage('Please enter a valid 10-digit phone number (only numbers).');
        return false;
    }

    if (!email) {
        showErrorMessage('Please enter your email address.');
        return false;
    }

    if (!state) {
        showErrorMessage('Please enter your state.');
        return false;
    }

    if (!district) {
        showErrorMessage('Please enter your district.');
        return false;
    }

    if (!city) {
        showErrorMessage('Please enter your city.');
        return false;
    }

    if (!pincode) {
        showErrorMessage('Please enter your pincode.');
        return false;
    }

    if (pincode.length !== 6 || !/^\d{6}$/.test(pincode)) {
        showErrorMessage('Please enter a valid 6-digit pincode (only numbers).');
        return false;
    }

    if (!availability) {
        showErrorMessage('You must check the box to confirm availability for emergency donations.');
        return false;
    }

    console.log("Form validation passed");
    return true;
}

async function saveDonor(donor) {
    try {
        if (!db) {
            console.error("Firebase not initialized");
            console.log("db value:", db);
            console.log("typeof db:", typeof db);
            showErrorMessage("System error: Firebase not initialized. Please refresh the page.");
            return false;
        }

        console.log("Adding donor to Firestore...");
        const docRef = await db.collection(DONORS_COLLECTION).add(donor);
        console.log("✓ Donor saved successfully with ID:", docRef.id);
        console.log("✓ Data is now in Firestore collection: 'donors'");
        return true;
    } catch (error) {
        console.error("✗ Error saving donor:", error);
        console.error("Error code:", error.code);
        console.error("Error message:", error.message);
        console.error("Full error:", error);
        
        let errorMsg = "Error saving donor. Please try again.";
        if (error.code === 'permission-denied') {
            errorMsg = "Permission denied. Please configure Firestore security rules in Firebase Console.";
        } else if (error.code === 'unavailable') {
            errorMsg = "Service unavailable. Please check your internet connection.";
        } else if (error.code === 'unauthenticated') {
            errorMsg = "Authentication error. Please check your internet connection.";
        } else if (error.message && error.message.includes('offline')) {
            errorMsg = "You appear to be offline. Please check your internet connection.";
        }
        
        showErrorMessage(errorMsg);
        return false;
    }
}

async function getDonors() {
    try {
        if (!db) {
            console.warn("Database not initialized");
            return [];
        }
        
        const snapshot = await db.collection(DONORS_COLLECTION)
            .orderBy('timestamp', 'desc')
            .get();
        const donors = [];
        
        snapshot.forEach(doc => {
            donors.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        console.log("Fetched " + donors.length + " donors from Firestore (ordered by registration time)");
        return donors;
    } catch (error) {
        console.error("Error fetching donors:", error);
        console.error("Error code:", error.code);
        
        if (error.code === 'permission-denied') {
            console.error("Check Firestore security rules!");
        }
        
        return [];
    }
}

async function deleteDonorFromDb(docId) {
    try {
        await db.collection(DONORS_COLLECTION).doc(docId).delete();
        console.log("Donor deleted successfully");
    } catch (error) {
        console.error("Error deleting donor:", error);
    }
}

async function updateDonorStatus(docId, availability) {
    try {
        await db.collection(DONORS_COLLECTION).doc(docId).update({
            '13_availability': availability
        });
        console.log("Donor status updated successfully");
    } catch (error) {
        console.error("Error updating donor:", error);
    }
}

async function displayAllDonors() {
    const donors = await getDonors();
    displayDonors(donors);
}

async function searchDonors() {
    const bloodGroup = document.getElementById('searchBloodGroup').value;
    const city = document.getElementById('searchCity').value.toLowerCase();

    const allDonors = await getDonors();
    
    let filteredDonors = allDonors.filter(donor => {
        const matchBlood = !bloodGroup || donor['04_bloodGroup'] === bloodGroup;
        const matchCity = !city || donor['11_city'].toLowerCase().includes(city) || donor['10_district'].toLowerCase().includes(city);
        return matchBlood && matchCity && donor['13_availability'];
    });

    displayDonors(filteredDonors);
}

function displayDonors(donors) {
    const resultsContainer = document.getElementById('donorResults');
    
    if (donors.length === 0) {
        resultsContainer.innerHTML = '<p class="no-results">No donors found. Register to become a donor!</p>';
        return;
    }

    resultsContainer.innerHTML = donors.map(donor => `
        <div class="donor-card">
            <div class="donor-info">
                <div class="donor-field">
                    <span class="donor-label">Name</span>
                    <span class="donor-value">${escapeHtml(donor['01_fullName'])}</span>
                </div>
                <div class="donor-field">
                    <span class="donor-label">Blood Group</span>
                    <span class="donor-value" style="font-weight: bold; color: #dc3545; font-size: 1.2rem;">${donor['04_bloodGroup']}</span>
                </div>
                <div class="donor-field">
                    <span class="donor-label">City</span>
                    <span class="donor-value">${escapeHtml(donor['11_city'])}</span>
                </div>
                <div class="donor-field">
                    <span class="donor-label">Phone</span>
                    <span class="donor-value">${formatPhoneNumber(donor['06_phone'])}</span>
                </div>
                <div class="donor-field">
                    <span class="donor-label">Age</span>
                    <span class="donor-value">${donor['02_age']}</span>
                </div>
                <div class="donor-field">
                    <span class="donor-label">Last Donation</span>
                    <span class="donor-value">${donor.lastDonation}</span>
                </div>
            </div>
        </div>
    `).join('');
}

function showSuccessMessage(message) {
    const form = document.getElementById('donorForm');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'success-message';
    messageDiv.textContent = message;
    form.insertBefore(messageDiv, form.firstChild);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

function showErrorMessage(message) {
    const form = document.getElementById('donorForm');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'error-message';
    messageDiv.textContent = message;
    form.insertBefore(messageDiv, form.firstChild);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
    }
}

function formatPhoneNumber(phone) {
    return `9XXXXXXXXX`.replace(/X/g, () => phone[Math.floor(Math.random() * phone.length)]);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function displayAdminDonors() {
    await waitForFirebase();
    const donors = await getDonors();
    displayAdminTable(donors);
}

function displayAdminTable(donors) {
    const tbody = document.getElementById('adminDonorsTable');
    
    if (donors.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 2rem;">No donors registered yet</td></tr>';
        return;
    }

    tbody.innerHTML = donors.map(donor => `
        <tr>
            <td>${escapeHtml(donor['01_fullName'])}</td>
            <td><strong style="color: #dc3545;">${donor['04_bloodGroup']}</strong></td>
            <td>${escapeHtml(donor['11_city'])}</td>
            <td>${formatPhoneNumber(donor['06_phone'])}</td>
            <td>${donor['02_age']}</td>
            <td>${donor['05_weight']} kg</td>
            <td>${donor.lastDonation}</td>
            <td>
                <span class="status-badge ${donor['13_availability'] ? 'status-active' : 'status-inactive'}">
                    ${donor['13_availability'] ? 'Available' : 'Unavailable'}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-view" onclick="viewDonorDetails('${donor.id}')">View</button>
                    <button class="btn btn-toggle" onclick="toggleDonorStatus('${donor.id}')">Toggle</button>
                    <button class="btn btn-delete" onclick="deleteDonor('${donor.id}')">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

async function filterAdminDonors() {
    await waitForFirebase();
    const bloodGroup = document.getElementById('adminBloodGroup').value;
    const city = document.getElementById('adminCity').value.toLowerCase();

    const allDonors = await getDonors();
    
    let filteredDonors = allDonors.filter(donor => {
        const matchBlood = !bloodGroup || donor['04_bloodGroup'] === bloodGroup;
        const matchCity = !city || donor['11_city'].toLowerCase().includes(city) || donor['10_district'].toLowerCase().includes(city);
        return matchBlood && matchCity;
    });

    displayAdminTable(filteredDonors);
}

function resetFilters() {
    document.getElementById('adminBloodGroup').value = '';
    document.getElementById('adminCity').value = '';
    displayAdminDonors();
}

async function viewDonorDetails(donorId) {
    const donors = await getDonors();
    const donor = donors.find(d => d.id === donorId);
    
    if (!donor) return;

    const modalBody = document.getElementById('donorModalBody');
    modalBody.innerHTML = `
        <div class="detail-row">
            <span class="detail-label">Full Name:</span>
            <span class="detail-value">${escapeHtml(donor['01_fullName'])}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Age:</span>
            <span class="detail-value">${donor['02_age']}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Gender:</span>
            <span class="detail-value">${donor['03_gender']}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Blood Group:</span>
            <span class="detail-value" style="color: #dc3545; font-weight: bold; font-size: 1.2rem;">${donor['04_bloodGroup']}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Phone:</span>
            <span class="detail-value">${donor['06_phone']}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Email:</span>
            <span class="detail-value">${escapeHtml(donor['07_email'])}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Address:</span>
            <span class="detail-value">${escapeHtml(donor['08_address'])}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">City:</span>
            <span class="detail-value">${escapeHtml(donor['11_city'])}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">District:</span>
            <span class="detail-value">${escapeHtml(donor['10_district'])}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">State:</span>
            <span class="detail-value">${escapeHtml(donor['09_state'])}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Pincode:</span>
            <span class="detail-value">${donor['12_pincode']}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Weight:</span>
            <span class="detail-value">${donor['05_weight']} kg</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Last Donation:</span>
            <span class="detail-value">${donor.lastDonation}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Medical Issues:</span>
            <span class="detail-value">${donor.medicalIssues}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Status:</span>
            <span class="detail-value">
                <span class="status-badge ${donor['13_availability'] ? 'status-active' : 'status-inactive'}">
                    ${donor['13_availability'] ? 'Available' : 'Unavailable'}
                </span>
            </span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Registered:</span>
            <span class="detail-value">${donor['14_registrationDate']}</span>
        </div>
    `;

    document.getElementById('donorModal').classList.add('show');
}

function closeDonorModal() {
    document.getElementById('donorModal').classList.remove('show');
}

async function toggleDonorStatus(donorId) {
    const donors = await getDonors();
    const donor = donors.find(d => d.id === donorId);
    
    if (!donor) return;

    const newStatus = !donor['13_availability'];
    await updateDonorStatus(donorId, newStatus);
    
    await displayAdminDonors();
    await updateStats();
}

async function deleteDonor(donorId) {
    if (confirm('Are you sure you want to delete this donor record?')) {
        await deleteDonorFromDb(donorId);
        await displayAdminDonors();
        await updateStats();
    }
}

async function updateStats() {
    await waitForFirebase();
    const donors = await getDonors();
    const availableDonors = donors.filter(d => d['13_availability']).length;

    const totalElement = document.getElementById('totalDonors');
    const availableElement = document.getElementById('availableDonors');
    
    if (totalElement) totalElement.textContent = donors.length;
    if (availableElement) availableElement.textContent = availableDonors;
}
