
/* ============================================================
   Preloader JS
   ============================================================ */
window.addEventListener("load", function () {
  var preloader = document.getElementById("preloader");
  if (!preloader) return;

  /* انتظر على الأقل 2.4 ثانية لتكتمل أنيميشن ECG */
  var minTime = 900;
  var startTime = Date.now();
  var elapsed = Date.now() - startTime;
  var delay = Math.max(0, minTime - elapsed);

  setTimeout(function () {
    preloader.classList.add("hide");
    /* احذفه من DOM بعد انتهاء الـ transition */
    preloader.addEventListener("transitionend", function () {
      preloader.remove();
    }, { once: true });
  }, delay);
});

/* ============================================================
   Navbar
   ============================================================ */
(function () {
    function initNavbar() {
        const menu     = document.getElementById("navMenu");
        const overlay  = document.querySelector(".overlay");
        const menuIcon = document.querySelector(".menu-icon");

        if (!menu) return;

        window.toggleMenu = function () {
            menu.classList.toggle("show");
            if (overlay) overlay.classList.toggle("show");
        };

        document.addEventListener("click", function (event) {
            if (menu.classList.contains("show")) {
                const isClickInsideMenu = menu.contains(event.target);
                const isClickOnIcon    = menuIcon && menuIcon.contains(event.target);
                if (!isClickInsideMenu && !isClickOnIcon) {
                    menu.classList.remove("show");
                    if (overlay) overlay.classList.remove("show");
                }
            }
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initNavbar);
    } else {
        initNavbar();
    }
})();


/* ============================================================
   Slider — اعرف خطاك
   ============================================================ */
(function () {
    function initSlider() {
        const slider  = document.querySelector(".slider");
        const slides  = document.querySelectorAll(".slide");
        const nextBtn = document.querySelector(".next");
        const prevBtn = document.querySelector(".prev");

        if (!slider || slides.length === 0) return;

        let sliderIndex = 0;

        function updateSlider() {
            slider.style.transform = "translateX(-" + (sliderIndex * 100) + "%)";
        }

        if (nextBtn) {
            nextBtn.addEventListener("click", function () {
                sliderIndex = (sliderIndex + 1) % slides.length;
                updateSlider();
            });
        }

        if (prevBtn) {
            prevBtn.addEventListener("click", function () {
                sliderIndex = (sliderIndex - 1 + slides.length) % slides.length;
                updateSlider();
            });
        }

        updateSlider();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initSlider);
    } else {
        initSlider();
    }
})();


/* ============================================================
   Testimonials — آراء العملاء
   ============================================================ */
(function () {
    function initTestimonials() {
        const testimonials = [
            "الدورات التعليمية بسيطة ومفهومة، وحسّستني إني أقدر أساعد غيري وقت الحاجة",
            "الموقع ساعدني أفهم أتصرف إزاي في موقف طارئ بهدوء، والمعلومات كانت واضحة وسهلة",
            "فكرة الموقع ممتازة وبتجمع كل المعلومات المهمة في مكان واحد بشكل منظم"
        ];

        const avatars = document.querySelectorAll(".avatar");
        const message = document.getElementById("testimonialMessage");
        const nextBtn = document.getElementById("next");
        const prevBtn = document.getElementById("prev");

        if (!message || !nextBtn || !prevBtn || avatars.length === 0) return;

        let testimonialIndex = 0;

        function updateTestimonial(i) {
            avatars.forEach(function (a) { a.classList.remove("active"); });
            avatars[i].classList.add("active");
            message.textContent = testimonials[i];
        }

        nextBtn.addEventListener("click", function () {
            testimonialIndex = (testimonialIndex + 1) % testimonials.length;
            updateTestimonial(testimonialIndex);
        });

        prevBtn.addEventListener("click", function () {
            testimonialIndex = (testimonialIndex - 1 + testimonials.length) % testimonials.length;
            updateTestimonial(testimonialIndex);
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initTestimonials);
    } else {
        initTestimonials();
    }
})();


/* ============================================================
   AI Bot Button
   ============================================================ */
(function () {
    function initAiBot() {
        var btn = document.querySelector(".ai-bot");
        if (!btn) return;
        btn.addEventListener("click", function () {
            window.location.href = "chat-ai-main/index.html";
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initAiBot);
    } else {
        initAiBot();
    }
})();
