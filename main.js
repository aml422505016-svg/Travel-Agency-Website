const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        navLinks.classList.toggle("open");
    });
}

const quickSearchForm = document.getElementById("quickSearchForm");
if (quickSearchForm) {
    quickSearchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const destination = document.getElementById("searchDestination").value.trim();
        const category = document.getElementById("searchCategory").value;
        const params = new URLSearchParams();
        if (destination) params.set("q", destination);
        if (category) params.set("category", category);
        window.location.href = `destinations.html?${params.toString()}`;
    });
}

const filterButtons = document.querySelectorAll(".filter-btn");
const destinationCards = document.querySelectorAll(".destination-card");
const budgetFilter = document.getElementById("budgetFilter");

function applyDestinationFilters() {
    if (!destinationCards.length) return;
    const activeBtn = document.querySelector(".filter-btn.active");
    const selectedCategory = activeBtn ? activeBtn.dataset.category : "all";
    const maxPrice = budgetFilter && budgetFilter.value !== "all" ? Number(budgetFilter.value) : Infinity;

    destinationCards.forEach((card) => {
        const category = card.dataset.category;
        const price = Number(card.dataset.price);
        const matchCategory = selectedCategory === "all" || category === selectedCategory;
        const matchPrice = price <= maxPrice;
        card.style.display = matchCategory && matchPrice ? "flex" : "none";
    });
}

if (filterButtons.length) {
    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            filterButtons.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            applyDestinationFilters();
        });
    });
}

if (budgetFilter) {
    budgetFilter.addEventListener("change", applyDestinationFilters);
}

const urlParams = new URLSearchParams(window.location.search);
if (destinationCards.length && (urlParams.get("q") || urlParams.get("category"))) {
    const q = (urlParams.get("q") || "").toLowerCase();
    const cat = urlParams.get("category") || "all";

    if (cat !== "all") {
        filterButtons.forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.category === cat);
        });
    }

    destinationCards.forEach((card) => {
        const title = (card.dataset.name || "").toLowerCase();
        const category = card.dataset.category;
        const okCat = cat === "all" || category === cat;
        const okText = !q || title.includes(q);
        card.style.display = okCat && okText ? "flex" : "none";
    });
}

const bookingForm = document.getElementById("bookingForm");
if (bookingForm) {
    const tripSelect = document.getElementById("tripSelect");
    const packageSelect = document.getElementById("packageSelect");
    const travelersInput = document.getElementById("travelers");
    const summaryTrip = document.getElementById("summaryTrip");
    const summaryPackage = document.getElementById("summaryPackage");
    const summaryTravelers = document.getElementById("summaryTravelers");
    const summaryUnitPrice = document.getElementById("summaryUnitPrice");
    const summaryTotal = document.getElementById("summaryTotal");
    const successBox = document.getElementById("bookingSuccess");
    const errorBox = document.getElementById("bookingError");

    const tripPrices = {
        istanbul: { name: "إسطنبول، تركيا", price: 490 },
        dubai: { name: "دبي، الإمارات", price: 650 },
        bali: { name: "بالي، إندونيسيا", price: 890 },
        cappadocia: { name: "كابادوكيا، تركيا", price: 540 },
        sharm: { name: "شرم الشيخ، مصر", price: 390 },
        malaysia: { name: "كوالالمبور، ماليزيا", price: 760 }
    };

    const packageExtra = {
        economy: { name: "الاقتصادية", extra: 0 },
        family: { name: "العائلية", extra: 180 },
        luxury: { name: "الفاخرة", extra: 420 }
    };

    const paramTrip = urlParams.get("trip");
    const paramPkg = urlParams.get("package");
    if (paramTrip && tripPrices[paramTrip]) tripSelect.value = paramTrip;
    if (paramPkg && packageExtra[paramPkg]) packageSelect.value = paramPkg;

    function updateSummary() {
        const trip = tripPrices[tripSelect.value] || tripPrices.istanbul;
        const pkg = packageExtra[packageSelect.value] || packageExtra.economy;
        const count = Math.max(1, Number(travelersInput.value) || 1);
        const unitPrice = trip.price + pkg.extra;
        const total = unitPrice * count;

        summaryTrip.textContent = trip.name;
        summaryPackage.textContent = pkg.name;
        summaryTravelers.textContent = String(count);
        summaryUnitPrice.textContent = `$${unitPrice}`;
        summaryTotal.textContent = `$${total}`;
    }

    tripSelect.addEventListener("change", updateSummary);
    packageSelect.addEventListener("change", updateSummary);
    travelersInput.addEventListener("input", updateSummary);
    updateSummary();

    bookingForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const departureDate = document.getElementById("departureDate").value;
        const count = Math.max(1, Number(travelersInput.value) || 1);
        const notes = document.getElementById("notes").value.trim();

        if (!fullName || !email || !phone || !departureDate) {
            successBox.style.display = "none";
            errorBox.style.display = "block";
            errorBox.textContent = "يرجى تعبئة جميع الحقول المطلوبة قبل إرسال الطلب.";
            return;
        }

        const booking = {
            fullName,
            email,
            phone,
            departureDate,
            travelers: count,
            trip: summaryTrip.textContent,
            packageName: summaryPackage.textContent,
            total: summaryTotal.textContent,
            notes
        };

        const savedBookings = JSON.parse(localStorage.getItem("bookings")) || [];
        savedBookings.push(booking);
        localStorage.setItem("bookings", JSON.stringify(savedBookings));

        errorBox.style.display = "none";
        successBox.style.display = "block";
        successBox.textContent = `تم حفظ طلب حجزك محلياً يا ${fullName} (رقم الطلب #${savedBookings.length}). الإجمالي التقديري: ${summaryTotal.textContent}.`;
        bookingForm.reset();
        if (paramTrip && tripPrices[paramTrip]) tripSelect.value = paramTrip;
        if (paramPkg && packageExtra[paramPkg]) packageSelect.value = paramPkg;
        updateSummary();
    });
}

const contactForm = document.getElementById("contactForm");
if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const msgBox = document.getElementById("contactSuccess");
        msgBox.style.display = "block";
        msgBox.textContent = "تم استلام رسالتك بنجاح، سيتواصل معك فريق آفاق للسفر قريباً.";
        contactForm.reset();
    });
}