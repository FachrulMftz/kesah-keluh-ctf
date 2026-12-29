(function () {
    // Hujan karakter latar belakang
    var c = document.getElementById('rain');
    if (c) {
        var ctx = c.getContext('2d');
        var chars = '01{}[]<>/\\$#ABCDEF'.split('');
        var size = 16, cols, drops;

        function resize() {
            c.width = window.innerWidth;
            c.height = window.innerHeight;
            cols = Math.floor(c.width / size);
            drops = Array(cols).fill(1).map(function () { return Math.random() * -50; });
        }
        resize();
        window.addEventListener('resize', resize);

        setInterval(function () {
            ctx.fillStyle = 'rgba(5, 7, 10, 0.12)';
            ctx.fillRect(0, 0, c.width, c.height);
            ctx.fillStyle = '#3dff7a';
            ctx.font = size + 'px monospace';
            for (var i = 0; i < drops.length; i++) {
                var t = chars[Math.floor(Math.random() * chars.length)];
                ctx.fillText(t, i * size, drops[i] * size);
                if (drops[i] * size > c.height && Math.random() > 0.975) drops[i] = 0;
                drops[i]++;
            }
        }, 60);
    }

    // Efek mengetik pada halaman terima kasih
    var el = document.getElementById('type');
    if (el) {
        var text = el.getAttribute('data-text'), i = 0;
        (function tick() {
            if (i <= text.length) {
                el.firstChild ? (el.firstChild.nodeValue = text.slice(0, i)) : el.appendChild(document.createTextNode(text.slice(0, i)));
                i++;
                setTimeout(tick, 45);
            }
        })();
    }
})();
