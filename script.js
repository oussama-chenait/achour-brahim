document.addEventListener('DOMContentLoaded', () => {
    const cursor = document.getElementById('custom-cursor');
    const follower = document.getElementById('cursor-follower');
    const bgGlow = document.getElementById('bg-glow');
    const canvas = document.getElementById('stars-bg');
    const ctx = canvas.getContext('2d');
    const magneticElements = document.querySelectorAll('.magnetic');
    const revealElements = document.querySelectorAll('.reveal');
    const floatingTexts = document.querySelectorAll('.floating-text');
    const progressBars = document.querySelectorAll('.progress');

    // Resize Canvas
    const resizeCanvas = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Stars Generation
    const stars = [];
    const isMobile = window.innerWidth < 768;
    const starCount = isMobile ? 50 : 150;

    class Star {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2;
            this.baseX = this.x;
            this.baseY = this.y;
            this.density = (Math.random() * 30) + 1;
        }
        draw() {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
        update(mouseX, mouseY) {
            let dx = mouseX - this.x;
            let dy = mouseY - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            let forceDirectionX = dx / distance;
            let forceDirectionY = dy / distance;
            let maxDistance = 150;
            let force = (maxDistance - distance) / maxDistance;
            let directionX = forceDirectionX * force * this.density;
            let directionY = forceDirectionY * force * this.density;

            if (distance < maxDistance) {
                this.x -= directionX;
                this.y -= directionY;
            } else {
                if (this.x !== this.baseX) {
                    let dx = this.x - this.baseX;
                    this.x -= dx / 15;
                }
                if (this.y !== this.baseY) {
                    let dy = this.y - this.baseY;
                    this.y -= dy / 15;
                }
            }
        }
    }

    for (let i = 0; i < starCount; i++) {
        stars.push(new Star());
    }

    // Custom Cursor Movement
    let mouseX = 0, mouseY = 0;
    let followerX = 0, followerY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        cursor.style.transform = `translate(${mouseX - 2}px, ${mouseY - 2}px)`;
        bgGlow.style.transform = `translate(${mouseX - 300}px, ${mouseY - 300}px)`;

        // Move floating text slightly
        floatingTexts.forEach((text, index) => {
            const movement = index % 2 === 0 ? 20 : -20;
            text.style.transform = `translate(${(mouseX - window.innerWidth / 2) / movement}px, ${(mouseY - window.innerHeight / 2) / movement}px)`;
        });
    });

    // Animation Loop
    const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < stars.length; i++) {
            stars[i].update(mouseX, mouseY);
            stars[i].draw();
        }

        followerX += (mouseX - followerX - 15) * 0.1;
        followerY += (mouseY - followerY - 15) * 0.1;
        follower.style.transform = `translate(${followerX}px, ${followerY}px)`;

        requestAnimationFrame(animate);
    };
    animate();

    // Cursor Interactions
    const hoverElements = document.querySelectorAll('a, button, .magnetic');
    hoverElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            follower.style.width = '60px';
            follower.style.height = '60px';
            follower.style.borderColor = 'var(--accent-color)';
            follower.style.backgroundColor = 'rgba(0, 242, 255, 0.05)';
        });
        el.addEventListener('mouseleave', () => {
            follower.style.width = '30px';
            follower.style.height = '30px';
            follower.style.borderColor = 'rgba(255, 255, 255, 0.3)';
            follower.style.backgroundColor = 'transparent';
        });
    });

    // Magnetic Effect
    magneticElements.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            el.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
        });

        el.addEventListener('mouseleave', () => {
            el.style.transform = `translate(0px, 0px)`;
        });
    });

    // Parallax Effect
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        revealElements.forEach(el => {
            const speed = 0.2;
            const yPos = -(scrolled * speed);
            if (el.classList.contains('active')) {
                el.style.transform = `translateY(${yPos * 0.1}px)`;
            }
        });
    });

    // Reveal on Scroll
    const observerOptions = {
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');

                // Trigger count animation for stats
                const statNumbers = entry.target.querySelectorAll('.number');
                statNumbers.forEach(num => startCounting(num));

                // Trigger skill bars
                const skillBars = entry.target.querySelectorAll('.progress');
                skillBars.forEach(bar => {
                    bar.style.width = bar.dataset.width;
                });
            }
        });
    }, observerOptions);

    revealElements.forEach(el => observer.observe(el));

    // Improved Number Counting Animation
    function startCounting(el) {
        if (el.dataset.counted) return;
        el.dataset.counted = "true";

        const target = parseInt(el.dataset.target);
        let count = 0;
        const duration = 2000;
        const startTime = performance.now();

        const updateCount = (timestamp) => {
            const progress = Math.min((timestamp - startTime) / duration, 1);
            count = Math.floor(progress * target);

            const prefix = target <= 20 ? "+" : "";
            const suffix = target === 100 ? "%" : "";
            el.innerText = prefix + count + (target === 100 ? "" : "");
            if (target === 100) el.innerText = count + "%";

            if (progress < 1) {
                requestAnimationFrame(updateCount);
            } else {
                el.innerText = prefix + target + (target === 100 ? "%" : "");
            }
        };
        requestAnimationFrame(updateCount);
    }
});
