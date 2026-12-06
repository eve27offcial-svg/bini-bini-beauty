/* ==========================================
   BINIBINI ADMIN SYSTEM
========================================== */


/* ==========================================
   ADMIN LOGIN
========================================== */

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "binibini123";


if (document.getElementById("admin-login-form")) {

    document
        .getElementById("admin-login-form")
        .addEventListener("submit", function (e) {

            e.preventDefault();

            const username =
                document
                .getElementById("admin-username")
                .value
                .trim();

            const password =
                document
                .getElementById("admin-password")
                .value;

            const error =
                document.getElementById("login-error");


            if (
                username === ADMIN_USERNAME &&
                password === ADMIN_PASSWORD
            ) {

                sessionStorage.setItem(
                    "binibiniAdmin",
                    "true"
                );

                window.location.href = "admin.html";

            } else {

                error.textContent =
                    "Incorrect username or password.";

            }

        });

}


/* ==========================================
   PROTECT ADMIN DASHBOARD
========================================== */

if (
    window.location.pathname.includes("admin.html")
) {

    const loggedIn =
        sessionStorage.getItem("binibiniAdmin");

    if (loggedIn !== "true") {

        window.location.href =
            "admin-login.html";

    }

}


/* ==========================================
   LOGOUT
========================================== */

function adminLogout() {

    sessionStorage.removeItem(
        "binibiniAdmin"
    );

    window.location.href =
        "admin-login.html";
}


/* ==========================================
   GET BOOKINGS
========================================== */

function getBookings() {

    return JSON.parse(
        localStorage.getItem("binibiniBookings")
        || "[]"
    );

}


/* ==========================================
   SAVE BOOKINGS
========================================== */

function saveBookings(bookings) {

    localStorage.setItem(
        "binibiniBookings",
        JSON.stringify(bookings)
    );

}


/* ==========================================
   UPDATE STATISTICS
========================================== */

function updateStatistics() {

    const bookings =
        getBookings();

    const total =
        bookings.length;

    const pending =
        bookings.filter(
            b => b.status === "Pending"
        ).length;

    const confirmed =
        bookings.filter(
            b => b.status === "Confirmed"
        ).length;

    const cancelled =
        bookings.filter(
            b => b.status === "Cancelled"
        ).length;


    document.getElementById(
        "total-bookings"
    ).textContent = total;


    document.getElementById(
        "pending-bookings"
    ).textContent = pending;


    document.getElementById(
        "confirmed-bookings"
    ).textContent = confirmed;


    document.getElementById(
        "cancelled-bookings"
    ).textContent = cancelled;

}


/* ==========================================
   RENDER BOOKINGS
========================================== */

function renderBookings() {

    const table =
        document.getElementById(
            "booking-table-body"
        );

    if (!table) return;


    let bookings =
        getBookings();


    const search =
        document.getElementById(
            "search-bookings"
        ).value
        .toLowerCase();


    const filter =
        document.getElementById(
            "status-filter"
        ).value;


    bookings =
        bookings.filter(function (booking) {

            const matchesSearch =

                (booking.name || "")
                .toLowerCase()
                .includes(search)

                ||

                (booking.service || "")
                .toLowerCase()
                .includes(search)

                ||

                (booking.contact || "")
                .toLowerCase()
                .includes(search);


            const matchesStatus =

                filter === "all"
                ||
                booking.status === filter;


            return (
                matchesSearch &&
                matchesStatus
            );

        });


    table.innerHTML = "";


    const noBookings =
        document.getElementById(
            "no-bookings"
        );


    if (bookings.length === 0) {

        noBookings.style.display =
            "block";

        updateStatistics();

        return;

    }


    noBookings.style.display =
        "none";


    bookings.forEach(function (booking) {

        const row =
            document.createElement("tr");


        let statusClass =
            "status-pending";


        if (booking.status === "Confirmed") {

            statusClass =
                "status-confirmed";

        }

        if (booking.status === "Cancelled") {

            statusClass =
                "status-cancelled";

        }


        row.innerHTML = `

            <td>
                <strong>
                    ${escapeHTML(booking.name || "")}
                </strong>
            </td>

            <td>
                ${escapeHTML(booking.contact || "")}
            </td>

            <td>
                ${escapeHTML(booking.service || "")}
            </td>

            <td>
                ${escapeHTML(booking.date || "")}
            </td>

            <td>
                ${escapeHTML(booking.time || "")}
            </td>

            <td>

                <span class="status ${statusClass}">
                    ${escapeHTML(booking.status || "Pending")}
                </span>

            </td>

            <td>

                <div class="action-buttons">

                    ${
                        booking.status !== "Confirmed"
                        ?
                        `<button
                            class="confirm-btn"
                            onclick="updateBookingStatus('${booking.id}', 'Confirmed')">
                            Confirm
                        </button>`
                        :
                        ""
                    }


                    ${
                        booking.status !== "Cancelled"
                        ?
                        `<button
                            class="cancel-btn"
                            onclick="updateBookingStatus('${booking.id}', 'Cancelled')">
                            Cancel
                        </button>`
                        :
                        ""
                    }


                    <button
                        class="edit-btn"
                        onclick="openEditModal('${booking.id}')">
                        Edit
                    </button>


                    <button
                        class="delete-btn"
                        onclick="deleteBooking('${booking.id}')">
                        Delete
                    </button>

                </div>

            </td>

        `;


        table.appendChild(row);

    });


    updateStatistics();

}


/* ==========================================
   UPDATE STATUS
========================================== */

function updateBookingStatus(id, status) {

    let bookings = JSON.parse(
        localStorage.getItem("binibiniBookings") || "[]"
    );

    // Convert both IDs to strings so number/string differences
    // don't cause "Booking not found"
    const booking = bookings.find(
        b => String(b.id) === String(id)
    );

    if (!booking) {
        alert("Booking not found.");
        return;
    }

    // Update admin booking status
    booking.status = status;

    localStorage.setItem(
        "binibiniBookings",
        JSON.stringify(bookings)
    );

    // Update the customer's booking record too
    let customerBookings = JSON.parse(
        localStorage.getItem("biniAppointments") || "[]"
    );

    const customerBooking = customerBookings.find(b =>
        String(b.id) === String(booking.id) ||
        String(b.bookingNumber) === String(booking.bookingNumber)
    );

    if (customerBooking) {
        customerBooking.status = status;

        localStorage.setItem(
            "biniAppointments",
            JSON.stringify(customerBookings)
        );
    }

    renderBookings();

    alert(
        `Booking ${status.toLowerCase()} successfully.`
    );
}


/* ==========================================
   DELETE BOOKING
========================================== */

function deleteBooking(id) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this booking?"
        );


    if (!confirmDelete) return;


    let bookings =
        getBookings();


    bookings =
        bookings.filter(
            b => String(b.id) !== String(id)
        );


    saveBookings(bookings);

    renderBookings();

}


/* ==========================================
   EDIT BOOKING
========================================== */

function openEditModal(id) {

    const bookings =
        getBookings();


    const booking =
        bookings.find(
            b => String(b.id) === String(id)
        );


    if (!booking) return;


    document.getElementById(
        "edit-id"
    ).value =
        booking.id;


    document.getElementById(
        "edit-name"
    ).value =
        booking.name || "";


    document.getElementById(
        "edit-contact"
    ).value =
        booking.contact || "";


    document.getElementById(
        "edit-service"
    ).value =
        booking.service || "";


    document.getElementById(
        "edit-date"
    ).value =
        booking.date || "";


    document.getElementById(
        "edit-time"
    ).value =
        booking.time || "";


    document.getElementById(
        "edit-status"
    ).value =
        booking.status || "Pending";


    document.getElementById(
        "edit-modal"
    ).classList.add("show");

}


function closeEditModal() {

    document.getElementById(
        "edit-modal"
    ).classList.remove("show");

}


/* ==========================================
   SAVE EDITED BOOKING
========================================== */

if (
    document.getElementById(
        "edit-booking-form"
    )
) {

    document.getElementById(
        "edit-booking-form"
    ).addEventListener(
        "submit",
        function (e) {

            e.preventDefault();


            const id =
                document.getElementById(
                    "edit-id"
                ).value;


            const bookings =
                getBookings();


            const booking =
                bookings.find(
                    b =>
                        String(b.id)
                        ===
                        String(id)
                );


            if (!booking) return;


            booking.name =
                document.getElementById(
                    "edit-name"
                ).value.trim();


            booking.contact =
                document.getElementById(
                    "edit-contact"
                ).value.trim();


            booking.service =
                document.getElementById(
                    "edit-service"
                ).value.trim();


            booking.date =
                document.getElementById(
                    "edit-date"
                ).value;


            booking.time =
                document.getElementById(
                    "edit-time"
                ).value;


            booking.status =
                document.getElementById(
                    "edit-status"
                ).value;


            saveBookings(bookings);

            closeEditModal();

            renderBookings();

            alert(
                "Booking successfully updated."
            );

        }
    );

}


/* ==========================================
   HTML SECURITY
========================================== */

function escapeHTML(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


/* ==========================================
   LOAD DASHBOARD
========================================== */

if (
    window.location.pathname.includes(
        "admin.html"
    )
) {

    renderBookings();

}/* ==========================================
   ADMIN APPOINTMENT CALENDAR
========================================== */

let calendarDate = new Date(2026, 10, 1);
let selectedCalendarDate = "";

function getAdminBookings() {
    return JSON.parse(
        localStorage.getItem("binibiniBookings") || "[]"
    );
}

function normalizeStatus(status) {
    return String(status || "Pending").toLowerCase();
}

function renderAdminCalendar() {

    const calendar = document.getElementById("admin-calendar");
    const monthYear = document.getElementById("calendar-month-year");

    if (!calendar || !monthYear) return;

    calendar.innerHTML = "";

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    monthYear.textContent = calendarDate.toLocaleString("en-US", {
        month: "long",
        year: "numeric"
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const bookings = getAdminBookings();

    // Empty spaces before first day
    for (let i = 0; i < firstDay; i++) {

        const empty = document.createElement("div");

        empty.className = "calendar-day empty";

        calendar.appendChild(empty);
    }

    for (let day = 1; day <= daysInMonth; day++) {

        const dateString =
            `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        const dayBookings = bookings.filter(
            booking => booking.date === dateString
        );

        const dayBox = document.createElement("div");

        dayBox.className = "calendar-day";

        if (dateString === selectedCalendarDate) {
            dayBox.classList.add("selected");
        }

        const today = new Date();

        const todayString =
            `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

        if (dateString === todayString) {
            dayBox.classList.add("today");
        }

        const number = document.createElement("div");

        number.className = "calendar-number";

        number.textContent = day;

        dayBox.appendChild(number);

        // Show appointments
        dayBookings.slice(0, 3).forEach(booking => {

            const appointment = document.createElement("div");

            appointment.className =
                `calendar-booking ${normalizeStatus(booking.status)}`;

            appointment.textContent =
                `${booking.time} • ${booking.name}`;

            appointment.title =
                `${booking.time} - ${booking.name} - ${booking.service}`;

            dayBox.appendChild(appointment);
        });

        if (dayBookings.length > 3) {

            const more = document.createElement("div");

            more.className = "calendar-more";

            more.textContent =
                `+${dayBookings.length - 3} more`;

            dayBox.appendChild(more);
        }

        dayBox.onclick = () => {

            selectedCalendarDate = dateString;

            renderAdminCalendar();

            showCalendarAppointments(
                dateString,
                dayBookings
            );
        };

        calendar.appendChild(dayBox);
    }

    // If no date selected, show current month's message
    if (!selectedCalendarDate) {
        document.getElementById("calendar-appointments").innerHTML =
            "<p>Select a date to view appointments.</p>";
    }
}


function showCalendarAppointments(date, bookings) {

    const container =
        document.getElementById("calendar-appointments");

    if (!container) return;

    const formattedDate =
        new Date(date + "T00:00:00").toLocaleDateString(
            "en-US",
            {
                month: "long",
                day: "numeric",
                year: "numeric"
            }
        );

    if (!bookings.length) {

        container.innerHTML = `
            <h3>${formattedDate}</h3>
            <p>No appointments scheduled for this date.</p>
        `;

        return;
    }

    let html = `<h3>${formattedDate}</h3>`;

    bookings
        .sort((a, b) => a.time.localeCompare(b.time))
        .forEach(booking => {

            const status =
                normalizeStatus(booking.status);

            html += `
                <div class="calendar-appointment-item">

                    <strong>
                        ${booking.time} — ${booking.name}
                    </strong>

                    <small>
                        Service: ${booking.service}
                    </small>

                    <small>
                        Contact: ${booking.contact || "N/A"}
                    </small>

                    <span class="calendar-status ${status}">
                        ${booking.status}
                    </span>

                </div>
            `;
        });

    container.innerHTML = html;
}


// PREVIOUS MONTH
document.getElementById("calendar-prev")?.addEventListener(
    "click",
    function () {

        calendarDate.setMonth(
            calendarDate.getMonth() - 1
        );

        selectedCalendarDate = "";

        renderAdminCalendar();
    }
);


// NEXT MONTH
document.getElementById("calendar-next")?.addEventListener(
    "click",
    function () {

        calendarDate.setMonth(
            calendarDate.getMonth() + 1
        );

        selectedCalendarDate = "";

        renderAdminCalendar();
    }
);


// INITIAL CALENDAR
renderAdminCalendar();
/* ==========================================
   WEBSITE CONTENT MANAGEMENT
========================================== */

const defaultWebsiteContent = {
    heroTitle: "Feel Beautiful. Feel BINIBINI.",
    
    heroDescription:
        "Experience beauty, care, and confidence at BINIBINI Beauty Lounge.",

    about:
        "BINIBINI Beauty Lounge is dedicated to providing quality beauty and wellness services in a relaxing and welcoming environment.",

    phone:
        "0912 345 6789",

    email:
        "binibinibeautylounge@gmail.com",

    address:
        "Bacoor, Cavite, Philippines",

    promoTitle:
        "Special Beauty Offers",

    promoDescription:
        "Enjoy our latest beauty promotions and exclusive offers at BINIBINI Beauty Lounge."
};


/* LOAD CONTENT */


function loadWebsiteContent() {

    let savedContent =
        JSON.parse(
            localStorage.getItem("binibiniWebsiteContent")
        );

    if (!savedContent) {
        savedContent = defaultWebsiteContent;
    }

    const heroTitle =
        document.getElementById("content-hero-title");

    const heroDescription =
        document.getElementById("content-hero-description");

    const about =
        document.getElementById("content-about");

    const phone =
        document.getElementById("content-phone");

    const email =
        document.getElementById("content-email");

    const address =
        document.getElementById("content-address");

    const promoTitle =
        document.getElementById("content-promo-title");

    const promoDescription =
        document.getElementById("content-promo-description");

    if (heroTitle)
        heroTitle.value = savedContent.heroTitle || "";

    if (heroDescription)
        heroDescription.value = savedContent.heroDescription || "";

    if (about)
        about.value = savedContent.about || "";

    if (phone)
        phone.value = savedContent.phone || "";

    if (email)
        email.value = savedContent.email || "";

    if (address)
        address.value = savedContent.address || "";

    if (promoTitle)
        promoTitle.value = savedContent.promoTitle || "";

    if (promoDescription)
        promoDescription.value = savedContent.promoDescription || "";

    // LOAD SAVED PROMOTION IMAGES
    adminPromotionImages = Array.isArray(savedContent.promotionImages)
        ? savedContent.promotionImages
        : [];

    renderPromotionMaterials();
}



/* SAVE CONTENT */


function saveWebsiteContent() {

    const websiteContent = {

        heroTitle:
            document.getElementById(
                "content-hero-title"
            ).value,

        heroDescription:
            document.getElementById(
                "content-hero-description"
            ).value,

        about:
            document.getElementById(
                "content-about"
            ).value,

        phone:
            document.getElementById(
                "content-phone"
            ).value,

        email:
            document.getElementById(
                "content-email"
            ).value,

        address:
            document.getElementById(
                "content-address"
            ).value,

        promoTitle:
            document.getElementById(
                "content-promo-title"
            ).value,

        promoDescription:
            document.getElementById(
                "content-promo-description"
            ).value,

        // SAVE PROMOTION IMAGES
        promotionImages: adminPromotionImages

    };

    try {

        localStorage.setItem(
            "binibiniWebsiteContent",
            JSON.stringify(websiteContent)
        );

    } catch (error) {

        alert(
            "Unable to save. Your browser storage may be full. " +
            "Please remove some promotion images or use smaller files."
        );

        return;
    }

    const message =
        document.getElementById("content-save-message");

    if (message) {

        message.textContent =
            "✓ Website content and promotion materials saved successfully.";

        setTimeout(() => {
            message.textContent = "";
        }, 4000);

    }
}



/* LOAD CONTENT WHEN ADMIN PAGE OPENS */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadWebsiteContent();

    }
);
/* ==========================================
   CUSTOMER CANCELLATION NOTIFICATIONS
========================================== */


/* ------------------------------------------
   GET UNREAD CANCELLATIONS
------------------------------------------ */

function getUnreadCancellationNotifications() {

    const bookings = JSON.parse(
        localStorage.getItem("binibiniBookings") || "[]"
    );

    return bookings.filter(function (booking) {

        return (
            booking.status === "Cancelled" &&
            booking.cancelledBy === "Customer" &&
            booking.notificationRead !== true
        );

    });

}


/* ------------------------------------------
   CREATE NOTIFICATION AREA
------------------------------------------ */

function createCancellationNotificationArea() {

    if (
        document.getElementById(
            "customer-cancellation-notification"
        )
    ) {
        return;
    }


    const notification = document.createElement("div");

    notification.id =
        "customer-cancellation-notification";


    notification.style.position = "fixed";
    notification.style.top = "20px";
    notification.style.right = "20px";
    notification.style.width = "360px";
    notification.style.maxWidth = "calc(100% - 40px)";
    notification.style.background = "#fff8f8";
    notification.style.border = "1px solid #d99a9a";
    notification.style.borderRadius = "12px";
    notification.style.padding = "20px";
    notification.style.boxShadow =
        "0 8px 30px rgba(0,0,0,0.15)";
    notification.style.zIndex = "99999";
    notification.style.fontFamily =
        "Poppins, Arial, sans-serif";


    document.body.appendChild(notification);

}


/* ------------------------------------------
   SHOW CANCELLATION NOTIFICATIONS
------------------------------------------ */

function checkCancellationNotifications() {

    createCancellationNotificationArea();


    const container =
        document.getElementById(
            "customer-cancellation-notification"
        );


    const notifications =
        getUnreadCancellationNotifications();


    if (notifications.length === 0) {

        container.style.display = "none";

        return;

    }


    container.style.display = "block";


    let html = `

        <div style="
            display:flex;
            justify-content:space-between;
            align-items:center;
            margin-bottom:15px;
        ">

            <strong style="
                color:#8f3f4f;
                font-size:16px;
            ">
                🔔 Appointment Cancellation
            </strong>

            <span style="
                background:#9b3d3d;
                color:white;
                border-radius:20px;
                padding:4px 9px;
                font-size:11px;
                font-weight:600;
            ">
                ${notifications.length}
            </span>

        </div>

    `;


    notifications.forEach(function (booking) {

        html += `

            <div style="
                border-top:1px solid #eadede;
                padding-top:14px;
                margin-top:14px;
            ">

                <p style="
                    margin:0 0 8px;
                    color:#333;
                    font-size:13px;
                    line-height:1.5;
                ">

                    <strong>
                        ${escapeHTML(
                            booking.name || "Customer"
                        )}
                    </strong>

                    cancelled their appointment.

                </p>


                <p style="
                    margin:4px 0;
                    color:#666;
                    font-size:12px;
                ">

                    <strong>Service:</strong>
                    ${escapeHTML(
                        booking.service || "N/A"
                    )}

                </p>


                <p style="
                    margin:4px 0;
                    color:#666;
                    font-size:12px;
                ">

                    <strong>Date:</strong>
                    ${escapeHTML(
                        booking.date || "N/A"
                    )}

                </p>


                <p style="
                    margin:4px 0;
                    color:#666;
                    font-size:12px;
                ">

                    <strong>Time:</strong>
                    ${escapeHTML(
                        booking.time || "N/A"
                    )}

                </p>


                <p style="
                    margin:4px 0 12px;
                    color:#666;
                    font-size:12px;
                ">

                    <strong>Booking #:</strong>
                    ${escapeHTML(
                        booking.bookingNumber || "N/A"
                    )}

                </p>


                <button
                    type="button"
                    onclick="markCancellationNotificationRead('${booking.id}')"
                    style="
                        background:#bd8192;
                        color:white;
                        border:none;
                        border-radius:20px;
                        padding:8px 16px;
                        cursor:pointer;
                        font-size:11px;
                        font-weight:600;
                    "
                >
                    Mark as Read
                </button>

            </div>

        `;

    });


    container.innerHTML = html;

}


/* ------------------------------------------
   MARK NOTIFICATION AS READ
------------------------------------------ */

function markCancellationNotificationRead(id) {

    const bookings =
        JSON.parse(
            localStorage.getItem(
                "binibiniBookings"
            ) || "[]"
        );


    const booking =
        bookings.find(function (booking) {

            return String(booking.id) ===
                String(id);

        });


    if (!booking) {
        return;
    }


    booking.notificationRead = true;


    localStorage.setItem(
        "binibiniBookings",
        JSON.stringify(bookings)
    );


    checkCancellationNotifications();

    renderBookings();

}


/* ------------------------------------------
   CHECK WHEN ADMIN PAGE OPENS
------------------------------------------ */

if (
    window.location.pathname.includes(
        "admin.html"
    )
) {

    document.addEventListener(
        "DOMContentLoaded",
        function () {

            checkCancellationNotifications();

        }
    );

}


/* ------------------------------------------
   REAL-TIME CANCELLATION DETECTION
------------------------------------------ */

window.addEventListener(
    "storage",
    function (event) {

        if (
            event.key === "binibiniBookings"
        ) {

            checkCancellationNotifications();

            renderBookings();

            updateStatistics();

        }

    }
);
/* ==========================================
   INVENTORY MANAGEMENT
========================================== */


const adminProducts = {

    p1: {
        name: "BINIBINI Sunscreen Protection Cream",
        price: 450,
        defaultStock: 10
    },

    p2: {
        name: "Bini-Bini Beauty Revitalizing Set",
        price: 350,
        defaultStock: 8
    }

};


/* ------------------------------------------
   GET INVENTORY
------------------------------------------ */

function getInventory() {

    let inventory =
        JSON.parse(
            localStorage.getItem("biniStock")
            || "null"
        );


    if (!inventory) {

        inventory = {
            p1: 10,
            p2: 8
        };

        localStorage.setItem(
            "biniStock",
            JSON.stringify(inventory)
        );

    }


    return inventory;

}


/* ------------------------------------------
   LOAD INVENTORY INTO ADMIN
------------------------------------------ */

function loadAdminInventory() {

    const inventory =
        getInventory();


    if (document.getElementById("admin-stock-p1")) {

        document.getElementById(
            "admin-stock-p1"
        ).textContent =
            inventory.p1 ?? 0;

    }


    if (document.getElementById("admin-stock-p2")) {

        document.getElementById(
            "admin-stock-p2"
        ).textContent =
            inventory.p2 ?? 0;

    }

}


/* ------------------------------------------
   UPDATE PRODUCT STOCK
------------------------------------------ */

function updateProductStock(productId) {

    const input =
        document.getElementById(
            `stock-input-${productId}`
        );


    if (!input) {
        return;
    }


    const newStock =
        Number(input.value);


    if (
        input.value === "" ||
        !Number.isInteger(newStock) ||
        newStock < 0
    ) {

        alert(
            "Please enter a valid stock quantity."
        );

        return;

    }


    const inventory =
        getInventory();


    inventory[productId] =
        newStock;


    localStorage.setItem(
        "biniStock",
        JSON.stringify(inventory)
    );


    const stockDisplay =
        document.getElementById(
            `admin-stock-${productId}`
        );


    if (stockDisplay) {

        stockDisplay.textContent =
            newStock;

    }


    const message =
        document.getElementById(
            `inventory-message-${productId}`
        );


    if (message) {

        message.textContent =
            "✓ Stock updated successfully.";

        setTimeout(function () {

            message.textContent = "";

        }, 3000);

    }

}


/* ------------------------------------------
   LOAD INVENTORY WHEN ADMIN OPENS
------------------------------------------ */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadAdminInventory();

    }
);

/* ==========================================
   PRODUCT PURCHASES / ORDER MANAGEMENT
   Uses the "biniPurchases" localStorage key
========================================== */


/* ------------------------------------------
   GET PRODUCT PURCHASES
------------------------------------------ */

function getProductPurchases() {

    try {

        const purchases = JSON.parse(
            localStorage.getItem("biniPurchases") || "[]"
        );

        return Array.isArray(purchases) ? purchases : [];

    } catch (error) {

        console.error("Unable to read product purchases:", error);

        return [];

    }

}


/* ------------------------------------------
   SAVE PRODUCT PURCHASES
------------------------------------------ */

function saveProductPurchases(purchases) {

    localStorage.setItem(
        "biniPurchases",
        JSON.stringify(purchases)
    );

}


/* ------------------------------------------
   FORMAT CURRENCY
------------------------------------------ */

function formatPurchaseCurrency(amount) {

    return "₱" + Number(amount || 0).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


/* ------------------------------------------
   FORMAT ORDER DATE
------------------------------------------ */

function formatPurchaseDate(value) {

    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return escapeHTML(value);
    }

    return date.toLocaleString("en-PH", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit"
    });

}


/* ------------------------------------------
   GET STATUS CLASS
------------------------------------------ */

function getPurchaseStatusClass(status) {

    const normalized =
        String(status || "Pending").toLowerCase();

    return [
        "pending",
        "processing",
        "completed",
        "cancelled"
    ].includes(normalized)
        ? normalized
        : "pending";

}


/* ==========================================
   DISPLAY CUSTOMER PURCHASES
========================================== */

function renderPurchases() {

    const table = document.getElementById(
        "purchase-table-body"
    );

    if (!table) return;


    const allPurchases = getProductPurchases();

    const searchInput = document.getElementById(
        "search-purchases"
    );

    const filterInput = document.getElementById(
        "purchase-status-filter"
    );


    const search = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    const filter = filterInput
        ? filterInput.value
        : "all";


    /* SEARCH AND FILTER ORDERS */

    const filteredPurchases = allPurchases.filter(order => {

        const items = Array.isArray(order.items)
            ? order.items
            : [];

        const itemsText = items.map(item =>
            `${item.productName || ""} ${item.productId || ""}`
        ).join(" ");


        const searchable = [

            order.orderNumber,
            order.customerName,
            order.email,
            order.customerContact,
            order.deliveryAddress,
            itemsText

        ].join(" ").toLowerCase();


        const status = order.status || "Pending";

        return searchable.includes(search) &&
            (filter === "all" || status === filter);

    }).sort((a, b) => {

        return new Date(b.date || 0) - new Date(a.date || 0);

    });


    /* CLEAR OLD TABLE CONTENT */

    table.innerHTML = "";


    /* DISPLAY EACH ORDER */

    filteredPurchases.forEach(order => {

        const row = document.createElement("tr");

        const items = Array.isArray(order.items)
            ? order.items
            : [];


        const itemsHTML = items.length

            ? items.map(item => `

                <div>
                    ${escapeHTML(
                        item.productName || item.productId || "Product"
                    )}

                    <span class="purchase-muted">
                        × ${Number(item.quantity || 0)}
                        — ${formatPurchaseCurrency(item.subtotal)}
                    </span>
                </div>

            `).join("")

            : "No item details";


        const status = order.status || "Pending";

        const statusClass =
            getPurchaseStatusClass(status);


        const delivery = order.orderType === "pickup"
            ? "Salon pickup"
            : "Delivery";


        const payment = String(
            order.paymentMethod || "—"
        ).toUpperCase();


        const paymentReference = order.paymentReference

            ? `<div class="purchase-muted">
                Ref: ${escapeHTML(order.paymentReference)}
               </div>`

            : "";


        row.innerHTML = `

            <td>
                <strong>
                    ${escapeHTML(order.orderNumber || "—")}
                </strong>
            </td>


            <td class="purchase-customer-cell">

                <strong>
                    ${escapeHTML(order.customerName || "—")}
                </strong>

                <div class="purchase-muted">
                    ${escapeHTML(order.email || "")}
                </div>

                <div class="purchase-muted">
                    ${escapeHTML(order.customerContact || "")}
                </div>

                ${
                    order.deliveryAddress
                    ? `<div class="purchase-muted">
                        ${escapeHTML(order.deliveryAddress)}
                       </div>`
                    : ""
                }

            </td>


            <td class="purchase-items-cell">
                ${itemsHTML}
            </td>


            <td>
                ${formatPurchaseDate(order.date)}
            </td>


            <td>
                ${delivery}
            </td>


            <td>

                ${escapeHTML(payment)}

                ${paymentReference}

            </td>


            <td>
                <strong>
                    ${formatPurchaseCurrency(order.total)}
                </strong>
            </td>


            <td>

                <span class="purchase-status ${statusClass}">
                    ${escapeHTML(status)}
                </span>

            </td>


            <td>

                <select
                    class="purchase-status-select"
                    aria-label="Update order status"
                    onchange="updatePurchaseStatus(
                        '${encodeURIComponent(String(order.orderNumber || ""))}',
                        this.value
                    )">

                    <option value="Pending"
                        ${status === "Pending" ? "selected" : ""}>
                        Pending
                    </option>

                    <option value="Processing"
                        ${status === "Processing" ? "selected" : ""}>
                        Processing
                    </option>

                    <option value="Completed"
                        ${status === "Completed" ? "selected" : ""}>
                        Completed
                    </option>

                    <option value="Cancelled"
                        ${status === "Cancelled" ? "selected" : ""}>
                        Cancelled
                    </option>

                </select>

            </td>

        `;


        table.appendChild(row);

    });


    /* SHOW EMPTY MESSAGE */

    const noPurchases = document.getElementById(
        "no-purchases"
    );

    if (noPurchases) {

        noPurchases.style.display =
            filteredPurchases.length ? "none" : "block";

    }


    updatePurchaseStatistics(allPurchases);

}


/* ==========================================
   UPDATE PURCHASE STATISTICS
========================================== */

function updatePurchaseStatistics(
    purchases = getProductPurchases()
) {

    const total = purchases.length;


    const pending = purchases.filter(
        order => (order.status || "Pending") === "Pending"
    ).length;


    const processing = purchases.filter(
        order => order.status === "Processing"
    ).length;


    const completed = purchases.filter(
        order => order.status === "Completed"
    ).length;


    const sales = purchases

        .filter(order => order.status !== "Cancelled")

        .reduce((sum, order) => {

            return sum + Number(order.total || 0);

        }, 0);


    const values = {

        "purchase-total-orders": total,

        "purchase-pending-orders": pending,

        "purchase-processing-orders": processing,

        "purchase-completed-orders": completed,

        "purchase-total-sales": formatPurchaseCurrency(sales)

    };


    Object.entries(values).forEach(([id, value]) => {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = value;
        }

    });

}


/* ==========================================
   UPDATE ORDER STATUS
========================================== */

function updatePurchaseStatus(
    encodedOrderNumber,
    newStatus
) {

    const orderNumber =
        decodeURIComponent(encodedOrderNumber);


    const allowedStatuses = [
        "Pending",
        "Processing",
        "Completed",
        "Cancelled"
    ];


    if (!allowedStatuses.includes(newStatus)) {
        return;
    }


    const purchases = getProductPurchases();


    const order = purchases.find(item =>

        String(item.orderNumber) === String(orderNumber)

    );


    if (!order) {

        alert(
            "Order not found. Please refresh the dashboard."
        );

        renderPurchases();

        return;

    }


    order.status = newStatus;

    order.statusUpdatedAt = new Date().toISOString();


    saveProductPurchases(purchases);


    renderPurchases();

}


/* ==========================================
   REAL-TIME PURCHASE UPDATES
========================================== */

window.addEventListener("storage", function(event) {

    if (event.key === "biniPurchases") {

        renderPurchases();

    }


    if (event.key === "biniStock") {

        loadAdminInventory();

    }

});


/* ==========================================
   LOAD PURCHASES WHEN ADMIN OPENS
========================================== */

document.addEventListener(
    "DOMContentLoaded",
    function() {

        renderPurchases();

        loadAdminInventory();

    }
);

/* ==========================================
   BINIBINI PROMOTION MATERIALS MANAGER
========================================== */

let adminPromotionImages = [];


/* COMPRESS PROMOTION IMAGE */

function compressPromotionImage(file) {

    return new Promise((resolve, reject) => {

        if (!file.type.startsWith("image/")) {
            reject(new Error("Please select an image file."));
            return;
        }

        if (file.size > 8 * 1024 * 1024) {
            reject(new Error("Image must be smaller than 8 MB."));
            return;
        }

        const reader = new FileReader();

        reader.onerror = () => {
            reject(new Error("Unable to read this image."));
        };

        reader.onload = () => {

            const image = new Image();

            image.onerror = () => {
                reject(new Error("Unable to process this image."));
            };

            image.onload = () => {

                const maxWidth = 1200;
                const maxHeight = 1600;

                const scale = Math.min(
                    1,
                    maxWidth / image.naturalWidth,
                    maxHeight / image.naturalHeight
                );

                const width = Math.max(
                    1,
                    Math.round(image.naturalWidth * scale)
                );

                const height = Math.max(
                    1,
                    Math.round(image.naturalHeight * scale)
                );

                const canvas = document.createElement("canvas");

                canvas.width = width;
                canvas.height = height;

                const context = canvas.getContext("2d");

                context.fillStyle = "#ffffff";
                context.fillRect(0, 0, width, height);

                context.drawImage(
                    image,
                    0,
                    0,
                    width,
                    height
                );

                resolve(
                    canvas.toDataURL("image/jpeg", 0.75)
                );

            };

            image.src = reader.result;
        };

        reader.readAsDataURL(file);

    });
}


/* ADD PROMOTION MATERIALS */

async function addPromotionMaterials() {

    const picker =
        document.getElementById("content-promo-images");

    const files = Array.from(picker.files || []);

    const message =
        document.getElementById("promotion-upload-message");

    if (!files.length) {

        alert("Please choose at least one promotion image.");

        return;
    }

    let added = 0;
    const errors = [];

    for (const file of files) {

        try {

            const compressedImage =
                await compressPromotionImage(file);

            const currentSize =
                adminPromotionImages.reduce(
                    (total, item) => total + (item.image || "").length,
                    0
                );

            // Keep browser storage within a safer size limit.
            if (currentSize + compressedImage.length > 1500000) {
                throw new Error(
                    "Storage limit reached. Remove an older poster or use fewer images."
                );
            }

            adminPromotionImages.push({

                id: "promo-" + Date.now() + "-" +
                    adminPromotionImages.length,

                name: file.name,

                image: compressedImage

            });

            added++;

        } catch (error) {

            errors.push(file.name + ": " + error.message);

        }

    }

    renderPromotionMaterials();

    picker.value = "";

    if (message) {

        message.textContent =
            added + " promotion material(s) added. Click Save Website Content to keep your changes.";

    }

    if (errors.length) {

        alert(errors.join("\n"));

    }

}


/* DISPLAY PROMOTION PREVIEWS */

function renderPromotionMaterials() {

    const container =
        document.getElementById("promotion-material-list");

    if (!container) return;

    container.innerHTML = "";

    if (!adminPromotionImages.length) {

        const empty = document.createElement("p");

        empty.className = "promotion-empty";

        empty.textContent =
            "No additional promotion materials added yet.";

        container.appendChild(empty);

        return;
    }

    adminPromotionImages.forEach(material => {

        const card = document.createElement("div");

        card.className = "promotion-material-item";

        const image = document.createElement("img");

        image.src = material.image;

        image.alt = material.name || "Promotion material";

        const name = document.createElement("p");

        name.className = "promotion-material-name";

        name.textContent = material.name;

        const removeButton =
            document.createElement("button");

        removeButton.type = "button";

        removeButton.className = "remove-promotion-btn";

        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", () => {

            removePromotionMaterial(material.id);

        });

        card.appendChild(image);

        card.appendChild(name);

        card.appendChild(removeButton);

        container.appendChild(card);

    });

}


/* REMOVE PROMOTION */

function removePromotionMaterial(id) {

    adminPromotionImages =
        adminPromotionImages.filter(
            material => material.id !== id
        );

    renderPromotionMaterials();

    const message =
        document.getElementById("promotion-upload-message");

    if (message) {

        message.textContent =
            "Promotion removed. Click Save Website Content to save the changes.";

    }

}

/* ==========================================
   BINIBINI GALLERY MATERIALS MANAGER
========================================== */

let adminGalleryImages = [];


/* LOAD SAVED GALLERY IMAGES */

function loadGalleryMaterials() {

    try {

        adminGalleryImages = JSON.parse(
            localStorage.getItem("biniGalleryImages") || "[]"
        );

    } catch (error) {

        adminGalleryImages = [];

    }

    renderGalleryMaterials();

}


/* COMPRESS GALLERY IMAGE */

function compressGalleryImage(file) {

    return new Promise((resolve, reject) => {

        if (!file.type.startsWith("image/")) {
            reject(new Error("Please select an image file."));
            return;
        }

        if (file.size > 8 * 1024 * 1024) {
            reject(new Error("Image must be smaller than 8 MB."));
            return;
        }

        const reader = new FileReader();

        reader.onerror = () => {
            reject(new Error("Unable to read this image."));
        };

        reader.onload = () => {

            const image = new Image();

            image.onerror = () => {
                reject(new Error("Unable to process this image."));
            };

            image.onload = () => {

                const maxWidth = 1100;
                const maxHeight = 1100;

                const scale = Math.min(
                    1,
                    maxWidth / image.naturalWidth,
                    maxHeight / image.naturalHeight
                );

                const width = Math.round(
                    image.naturalWidth * scale
                );

                const height = Math.round(
                    image.naturalHeight * scale
                );

                const canvas = document.createElement("canvas");

                canvas.width = width;
                canvas.height = height;

                const context = canvas.getContext("2d");

                context.fillStyle = "#ffffff";
                context.fillRect(0, 0, width, height);

                context.drawImage(
                    image,
                    0,
                    0,
                    width,
                    height
                );

                resolve(
                    canvas.toDataURL("image/jpeg", 0.70)
                );

            };

            image.src = reader.result;

        };

        reader.readAsDataURL(file);

    });

}


/* ADD GALLERY IMAGES */

async function addGalleryMaterials() {

    const picker =
        document.getElementById("content-gallery-images");

    const files = Array.from(picker.files || []);

    const message =
        document.getElementById("gallery-upload-message");

    if (!files.length) {

        alert("Please choose at least one gallery image.");

        return;
    }

    let added = 0;
    const errors = [];

    for (const file of files) {

        try {

            const imageData =
                await compressGalleryImage(file);

            adminGalleryImages.push({

                id: "gallery-" + Date.now() + "-" +
                    adminGalleryImages.length,

                name: file.name,

                image: imageData

            });

            added++;

        } catch (error) {

            errors.push(file.name + ": " + error.message);

        }

    }

    renderGalleryMaterials();

    picker.value = "";

    if (message) {

        message.textContent =
            added + " gallery image(s) added. Remember to save your gallery.";

    }

    if (errors.length) {

        alert(errors.join("\n"));

    }

}


/* DISPLAY GALLERY PREVIEWS */

function renderGalleryMaterials() {

    const container =
        document.getElementById("gallery-material-list");

    if (!container) return;

    container.innerHTML = "";

    if (!adminGalleryImages.length) {

        const empty = document.createElement("p");

        empty.textContent =
            "No additional gallery images uploaded yet.";

        container.appendChild(empty);

        return;
    }

    adminGalleryImages.forEach(material => {

        const card = document.createElement("div");

        card.className = "gallery-material-item";

        const image = document.createElement("img");

        image.src = material.image;

        image.alt = material.name || "Gallery image";

        const name = document.createElement("p");

        name.textContent = material.name;

        const removeButton =
            document.createElement("button");

        removeButton.type = "button";

        removeButton.className = "remove-gallery-btn";

        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", () => {

            removeGalleryMaterial(material.id);

        });

        card.appendChild(image);
        card.appendChild(name);
        card.appendChild(removeButton);

        container.appendChild(card);

    });

}


/* REMOVE GALLERY IMAGE */

function removeGalleryMaterial(id) {

    adminGalleryImages =
        adminGalleryImages.filter(
            material => material.id !== id
        );

    renderGalleryMaterials();

    const message =
        document.getElementById("gallery-upload-message");

    if (message) {

        message.textContent =
            "Image removed. Save your gallery to apply the changes.";

    }

}


/* SAVE GALLERY IMAGES */

function saveGalleryMaterials() {

    const message =
        document.getElementById("gallery-upload-message");

    try {

        localStorage.setItem(
            "biniGalleryImages",
            JSON.stringify(adminGalleryImages)
        );

        if (message) {

            message.textContent =
                "✓ Gallery images saved successfully!";

        }

    } catch (error) {

        alert(
            "Unable to save all images. Browser storage may be full. " +
            "Try uploading fewer or smaller images."
        );

    }

}


/* LOAD WHEN ADMIN PAGE OPENS */

document.addEventListener(
    "DOMContentLoaded",
    loadGalleryMaterials
);
