/*!
 * Smart Play («Умный запуск») для Lampa 1.9.x+
 * Цель: Samsung AU8000 (Tizen 6.0). Чистый ES5, без зависимостей.
 * Торрент-сервер: TorrServer-совместимый (MonoServer, порт 8099).
 */
(function () {
    'use strict';

    if (window.plugin_smart_play_ready) return;
    window.plugin_smart_play_ready = true;

    var VERSION = '2.0.0';
    var COMPONENT = 'smart_play';
    var TORRSERVER_DEFAULT = 'http://127.0.0.1:8099';
    var PARSERS_DEFAULT = 'https://jac.black, https://jac.red, https://jacred.stream|pp';
    var VOICES_DEFAULT = 'ukr,укр,дубляж,dub,hdrezka,rhs,lostfilm,orig,eng';
    /* источники замера по очереди: {bytes} — размер в байтах, {mb} — в мегабайтах */
    var SPEED_URLS = [
        'https://speed.cloudflare.com/__down?bytes={bytes}',
        'https://de1.backend.librespeed.org/garbage.php?cors=true&ckSize={mb}',
        'https://de4.backend.librespeed.org/garbage.php?cors=true&ckSize={mb}'
    ];
    var SPEED_TIMEOUT = 8000;
    var PARSER_TIMEOUT = 7000;
    var RES_POINTS = { 2160: 70, 1080: 35, 720: 12, 480: 0 };
    /* промо CUB Premium; свои селекторы можно добавить в настройках */
    var CUB_SELECTORS = '.open--premium, .settings--account-premium, .button--subscribe, ' +
        '.selectbox-item__lock, .card__premium, .premium-banner, .ad-server';
    var FALLBACK_MBPS = 80;
    var BUTTON_TITLE = 'Умный запуск';
    var ICON = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" fill="currentColor"/></svg>';

    var busy = false;
    var speedBusy = false;
    var speedQueue = [];
    var autoplay = null;

    /* ================= Общие утилиты ================= */

    function log() {
        var args = ['[SmartPlay]'];
        for (var i = 0; i < arguments.length; i++) args.push(arguments[i]);
        if (window.console && console.log) console.log.apply(console, args);
    }

    function noty(text) {
        if (window.Lampa && Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show(text);
        else log(text);
    }

    function trim(s) {
        return String(s === undefined || s === null ? '' : s).replace(/^\s+|\s+$/g, '');
    }

    function sget(key, def) {
        try {
            var v = Lampa.Storage.get(key, def);
            return v === undefined || v === null || v === '' ? def : v;
        } catch (e) {
            return def;
        }
    }

    function sset(key, value) {
        try { Lampa.Storage.set(key, value); } catch (e) { log('storage', e); }
    }

    function bool(key, def) {
        var v = sget(key, def);
        return v === true || v === 'true';
    }

    function num(key, def) {
        var v = parseFloat(String(sget(key, def)).replace(',', '.'));
        return isNaN(v) ? def : v;
    }

    function each(list, fn) {
        for (var i = 0; list && i < list.length; i++) fn(list[i], i);
    }

    function round1(n) { return Math.round(n * 10) / 10; }

    function toggle(name) {
        try { Lampa.Controller.toggle(name || 'content'); } catch (e) { log('controller', e); }
    }

    function controllerName() {
        try { return Lampa.Controller.enabled().name; } catch (e) { return 'content'; }
    }

    function select(title, items, onSelect) {
        var prev = controllerName();
        if (!Lampa.Select || !Lampa.Select.show) return onSelect(items[0]);
        Lampa.Select.show({
            title: title,
            items: items,
            onSelect: function (item) {
                toggle(prev);
                onSelect(item);
            },
            onBack: function () {
                busy = false;
                toggle(prev);
            }
        });
    }

    /* ================= Замер скорости ================= */

    function speedUrl(template, bytes) {
        var url = template.replace('{bytes}', bytes).replace('{mb}', Math.max(1, Math.round(bytes / 1000000)));
        return url + (url.indexOf('?') === -1 ? '?' : '&') + '_=' + Date.now();
    }

    function download(template, bytes, done) {
        var xhr = new XMLHttpRequest();
        var start = Date.now();
        var firstTime = 0, firstBytes = 0, lastTime = 0, loaded = 0;
        var finished = false;
        var guard;

        function finish(ok) {
            if (finished) return;
            finished = true;
            clearTimeout(guard);

            var end = ok ? Date.now() : lastTime;
            var mbps = 0;
            /* считаем от первого пакета, чтобы не учитывать DNS/TLS */
            if (firstTime && loaded - firstBytes > 500000 && end - firstTime > 100) {
                mbps = (loaded - firstBytes) * 8 / ((end - firstTime) / 1000) / 1000000;
            } else if (end > start && (ok || loaded > 200000)) {
                mbps = loaded * 8 / ((end - start) / 1000) / 1000000;
            }
            done(mbps > 0 ? mbps : 0, (end - start) / 1000);
        }

        try {
            xhr.open('GET', speedUrl(template, bytes), true);
            xhr.responseType = 'arraybuffer';
            xhr.timeout = SPEED_TIMEOUT;
            xhr.onprogress = function (e) {
                loaded = e.loaded;
                lastTime = Date.now();
                if (!firstTime) {
                    firstTime = lastTime;
                    firstBytes = e.loaded;
                }
            };
            xhr.onload = function () {
                if (xhr.status >= 200 && xhr.status < 300) {
                    loaded = xhr.response && xhr.response.byteLength ? xhr.response.byteLength : bytes;
                    finish(true);
                } else {
                    loaded = 0;
                    finish(false);
                }
            };
            xhr.onerror = function () { loaded = 0; finish(false); };
            xhr.ontimeout = function () { finish(false); };
            guard = setTimeout(function () {
                finish(false);
                try { xhr.abort(); } catch (e) {}
            }, SPEED_TIMEOUT + 500);
            xhr.send();
        } catch (e) {
            log('speed', e);
            finish(false);
        }
    }

    function measureSpeed(callback) {
        speedQueue.push(callback);
        if (speedBusy) return;
        speedBusy = true;

        function complete(mbps) {
            var result = null;
            if (mbps > 0) {
                result = { mbps: round1(mbps), time: Date.now() };
                sset('sp_speed_cache', result);
                log('speed', result.mbps, 'Mbps');
            }
            speedBusy = false;
            var queue = speedQueue;
            speedQueue = [];
            each(queue, function (cb) { if (cb) cb(result); });
        }

        var urls = SPEED_URLS.slice(0);
        var own = trim(sget('sp_speed_url', ''));
        if (own) urls.unshift(own);

        function attempt(i) {
            if (i >= urls.length) return complete(0);
            download(urls[i], 5000000, function (first, seconds) {
                if (!first) {
                    log('speed source failed', urls[i]);
                    return attempt(i + 1);
                }
                /* быстрый канал: 5 МБ слишком мало, уточняем на 15 МБ */
                if (seconds < 1.2) {
                    download(urls[i], 15000000, function (second) { complete(Math.max(first, second)); });
                } else complete(first);
            });
        }
        attempt(0);
    }

    function cachedSpeed() {
        var c = sget('sp_speed_cache', null);
        if (typeof c === 'string') {
            try { c = JSON.parse(c); } catch (e) { c = null; }
        }
        return c && c.mbps > 0 ? c : null;
    }

    function getSpeed(callback) {
        var manual = num('sp_speed_manual', 0);
        if (manual > 0) return callback(manual, 'вручную');

        var cache = cachedSpeed();
        var ttl = num('sp_speed_ttl_min', 30);
        if (cache && (ttl === 0 || Date.now() - cache.time < ttl * 60000)) {
            return callback(cache.mbps, 'кэш');
        }

        noty('Измеряю скорость…');
        measureSpeed(function (result) {
            if (result) callback(result.mbps, 'замер');
            else if (cache) callback(cache.mbps, 'старый замер');
            else {
                noty('Замер не удался, считаю скорость ' + FALLBACK_MBPS + ' Мбит/с');
                callback(FALLBACK_MBPS, 'по умолчанию');
            }
        });
    }

    function speedText() {
        var ratio = num('sp_bitrate_ratio', 60) / 100;
        var manual = num('sp_speed_manual', 0);
        if (manual > 0) {
            return 'Вручную: ' + manual + ' Мбит/с · безопасный битрейт ~' + round1(manual * ratio) + ' Мбит/с';
        }
        var c = cachedSpeed();
        if (!c) return 'Замер ещё не выполнялся';
        var d = new Date(c.time);
        var two = function (n) { return (n < 10 ? '0' : '') + n; };
        return c.mbps + ' Мбит/с · безопасный битрейт ~' + round1(c.mbps * ratio) + ' Мбит/с · ' +
            two(d.getDate()) + '.' + two(d.getMonth() + 1) + ' ' + two(d.getHours()) + ':' + two(d.getMinutes());
    }

    /* ================= Разбор названий ================= */

    function lower(s) {
        return String(s || '').toLowerCase().replace(/ё/g, 'е');
    }

    function normalize(s) {
        return trim(lower(s)
            .replace(/&/g, ' and ')
            .replace(/['’`]/g, '')
            .replace(/[^a-z0-9а-яіїєґ\u00e0-\u024f]+/g, ' '));
    }

    /* Слово с границами: \b в JS не работает с кириллицей */
    function word(pattern) {
        return new RegExp('(^|[^a-z0-9а-яіїєґ])(' + pattern + ')(?![a-z0-9а-яіїєґ])');
    }

    var RE = {
        p2160: /2160[pрi]/,
        p1080: /1080[pрi]/,
        p720: /720[pр]/,
        p480: /480[pр]|576[pр]/,
        k4: word('4k|uhd'),
        hevc: word('hevc|[xhн]\\.?265'),
        avc: word('avc|[xhн]\\.?264'),
        av1: word('av1'),
        hdr10: /(^|[^a-z])(dv[ ._-]?)?hdr[ ._-]?10/,
        hdr: /(^|[^a-z])(dv[ ._-]?)?hdr(10)?(\+|plus)?(?![a-z])/,
        dv: word('dv|dv[ ._-]?hdr(10)?|dv8|dovi|dolby[ ._-]?vision'),
        dvBase: /profile[ ._-]?0?8|профил[ья][ ._-]?0?8|(^|[^a-z0-9])p8(\.[14])?(?![a-z0-9])|(dv|vision)[ ._-]?8\.[14]/,
        dts: /(^|[^a-z])dts(?![a-z])|dts-?hd/,
        truehd: /true-?hd/,
        atmos: word('atmos'),
        eac3: /(^|[^a-z])(e-?ac-?3|ddp|dd\+)/,
        ac3: word('ac-?3|dd[ .]?[25]\\.[01]|dolby digital'),
        aac: word('aac([ .]?[25]\\.[01])?'),
        cam: word('camrip|cam|hdcam|ts|hdts|telesync|tc|hdtc|telecine|экранка|звук с ts'),
        disc: /blu-?ray[ ._-]?disc|bdmv|\.iso|(^|[^a-z])(dvd[59]|iso)([^a-z]|$)/,
        threeD: word('3d|sbs|hsbs|half[ -]?sbs|hou'),
        remux: /remux/,
        bdrip: /bd-?rip|blu-?ray|brrip/,
        webdl: /web[ ._-]?dl(?![ ._-]?rip)/,
        webrip: /web[ ._-]?dl[ ._-]?rip|web[ ._-]?rip/,
        hdtv: /hdtv|tvrip|satrip/,
        dvdrip: /dvd-?rip/,
        hdrip: /hd-?rip/
    };

    var VOICES = {
        ukr: { label: 'UKR', re: /(^|[^a-zа-яіїєґ])(ukr(?![a-z])|ukrainian|укр(?![а-яіїєґ])|україн|украинск|ua(?![a-z]))/ },
        dub: { label: 'Дубляж', re: /дубляж|дублирован|дубльован|(^|[^a-z])dub(bed)?(?![a-z])|лицензия|itunes|\|\s*d\s*(?=[,|]|$)/ },
        hdrezka: { label: 'HDRezka', re: /rezka/ },
        rhs: { label: 'RHS', re: /(^|[^a-z])rhs(?![a-z])|red ?head ?sound/ },
        lostfilm: { label: 'LostFilm', re: /lost ?film|лостфильм/ },
        orig: { label: 'Original', re: /original|(^|[^a-z])orig(?![a-z])|оригинал/ },
        eng: { label: 'ENG', re: /(^|[^a-z])eng(?![a-z])|english|английск/ },
        rus: { label: 'RUS', re: /(^|[^a-z])rus(?![a-z])|(^|[^а-я])рус(ский|\.|(?![а-я]))/ }
    };
    var ALIASES = { 'укр': 'ukr', 'ua': 'ukr', 'дубляж': 'dub', 'дб': 'dub', 'rezka': 'hdrezka', 'original': 'orig', 'рус': 'rus' };

    function voiceList() {
        var raw = String(sget('sp_voice_priority', VOICES_DEFAULT)).split(',');
        var out = [], seen = {};
        each(raw, function (item) {
            var key = lower(trim(item));
            if (!key) return;
            key = ALIASES[key] || key;
            if (seen[key]) return;
            seen[key] = true;
            out.push(VOICES[key] ? { key: key, label: VOICES[key].label, re: VOICES[key].re } :
                { key: key, label: trim(item), re: word(key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) });
        });
        return out;
    }

    function parseRelease(raw) {
        var title = String(raw.Title || raw.title || '');
        var t = lower(title);
        var info = raw.info || {};

        /* языки субтитров не должны считаться озвучкой */
        var audio = t.replace(/(subs?|subtitles|субтитры|sub)\s*[:\-]?\s*\(?((rus|ukr|eng|ru|ua|en|multi|рус|укр|англ)(?![a-zа-яіїєґ])[\s,\/+.]*)+\)?/g, ' ');
        if (info.voices && info.voices.length) audio += ' | ' + lower(info.voices.join(' | '));
        if (/toloka|толока|mazepa/.test(lower(raw.Tracker))) audio += ' | ukr';

        var res = 0;
        if (RE.p2160.test(t)) res = 2160;
        else if (RE.p1080.test(t)) res = 1080;
        else if (RE.p720.test(t)) res = 720;
        else if (RE.p480.test(t)) res = 480;
        else if (RE.k4.test(t)) res = 2160;
        else if (info.quality >= 480) res = parseInt(info.quality, 10);

        var release = '';
        if (RE.remux.test(t)) release = 'Remux';
        else if (RE.webrip.test(t)) release = 'WEBRip';
        else if (RE.webdl.test(t)) release = 'WEB-DL';
        else if (RE.bdrip.test(t)) release = 'BDRip';
        else if (RE.hdtv.test(t)) release = 'HDTV';
        else if (RE.dvdrip.test(t)) release = 'DVDRip';
        else if (RE.hdrip.test(t)) release = 'HDRip';

        var dv = RE.dv.test(t);
        var hdr10 = RE.hdr10.test(t);

        return {
            res: res,
            hevc: RE.hevc.test(t),
            avc: RE.avc.test(t),
            av1: RE.av1.test(t),
            dv: dv,
            hdr10: hdr10,
            hdr: RE.hdr.test(t) || info.videotype === 'hdr',
            dvOnly: dv && !hdr10 && !RE.hdr.test(t) && !RE.dvBase.test(t),
            dts: RE.dts.test(t),
            truehd: RE.truehd.test(t),
            atmos: RE.atmos.test(t),
            eac3: RE.eac3.test(t),
            ac3: RE.ac3.test(t),
            aac: RE.aac.test(t),
            cam: RE.cam.test(t),
            disc: RE.disc.test(t),
            threeD: RE.threeD.test(t),
            release: release,
            audioText: audio
        };
    }

    function range(a, b) {
        var out = [];
        a = parseInt(a, 10);
        b = b ? parseInt(b, 10) : a;
        if (b < a || b - a > 40) b = a;
        for (var i = a; i <= b; i++) out.push(i);
        return out;
    }

    function parseSeasons(title, info) {
        var t = lower(title), m;
        if (/все сезоны|всі сезони|complete series|полный сериал/.test(t)) return 'all';
        m = t.match(/(^|[^a-z0-9])s(\d{1,2})\s*-\s*s?(\d{1,2})(?![0-9a-z])/);
        if (m) return range(m[2], m[3]);
        m = t.match(/(^|[^a-z0-9])s(\d{1,2})(?=e\d|[^0-9a-z]|$)/);
        if (m) return range(m[2]);
        m = t.match(/(^|[^0-9.])(\d{1,2})(\s*-\s*(\d{1,2}))?\s*(-?(й|и|ый|ий)\s+)?сезон/);
        if (m) return range(m[2], m[4]);
        m = t.match(/(сезоны?|сезони?|seasons?)\s*:?\s*(\d{1,2})(?!\d)(\s*-\s*(\d{1,2})(?!\d))?/);
        if (m) return range(m[2], m[4]);
        if (info && info.seasons && info.seasons.length) return info.seasons.slice(0);
        return [];
    }

    function countEpisodes(title, ctx, seasons) {
        var t = lower(title), m;
        m = t.match(/(\d{1,3})\s*-\s*(\d{1,3})\s*(?:серии|серий|серії)?\s*(из|of|з)\s*\d+/) ||
            t.match(/s\d{1,2}\s*e(\d{1,3})\s*-\s*e?(\d{1,3})/) ||
            t.match(/(серии|серія|серії|серия|episodes?)\s*:?\s*(\d{1,3})\s*-\s*(\d{1,3})/);
        if (m) {
            var a = parseInt(m.length === 4 && isNaN(m[1]) ? m[2] : m[1], 10);
            var b = parseInt(m.length === 4 && isNaN(m[1]) ? m[3] : m[2], 10);
            if (b >= a) return b - a + 1;
        }
        if (/s\d{1,2}\s*e\d{1,3}/.test(t)) return 1;
        m = t.match(/[\[(]\s*(\d{1,3})\s*(из|of|з)\s*\d+/);
        if (m) return Math.max(1, parseInt(m[1], 10));

        var list = seasons === 'all' ? [] : seasons;
        if (seasons === 'all') {
            for (var n in ctx.episodes) if (ctx.episodes.hasOwnProperty(n) && +n > 0) list.push(+n);
        }
        if (!list.length) list = [ctx.season];
        var total = 0;
        each(list, function (s) { total += ctx.episodes[s] || ctx.episodes[ctx.season] || 10; });
        return total || 10;
    }

    /* Та ли это картина? Отсекаем «Дюна 2», когда ищем «Дюну» */
    function matchTitle(raw, ctx) {
        var title = String(raw.Title || raw.title || '');
        var info = raw.info || {};
        var parts = title.split(/[\/|()\[\]]/);
        parts.push(info.name || '', info.originalname || '');

        var tail = /^$|^(19\d\d|20\d\d|s\d{1,2}|сезон|season|\d{1,2} (й |и )?сезон|все сезоны|2160p|1080p|720p|480p|4k|uhd|hevc|dv|dovi|dolby|hybrid|open matte|unrated|theatrical|web|bd|blu|hdr|hdtv|remux|extended|imax|remastered|directors)/;
        var found = false;

        each(parts, function (part) {
            var p = normalize(part);
            if (!p || found) return;
            each(ctx.titles, function (target) {
                if (p === target) found = true;
                else if (p.indexOf(target + ' ') === 0 && tail.test(p.slice(target.length + 1))) found = true;
            });
        });
        if (!found) return false;

        var years = (title.match(/(^|[^0-9])(19|20)\d\d(?![0-9pрi])/g) || []).map(function (y) {
            return parseInt(y.replace(/\D/g, ''), 10);
        });
        if (info.relased > 1900) years.push(parseInt(info.relased, 10));
        if (!ctx.year || !years.length) return true;

        for (var i = 0; i < years.length; i++) {
            if (ctx.serial ? years[i] >= ctx.year - 1 : Math.abs(years[i] - ctx.year) <= 1) return true;
        }
        return false;
    }

    /* ================= Скоринг ================= */

    function readSettings() {
        return {
            quality: String(sget('sp_quality', 'auto')),
            voices: voiceList(),
            requireVoice: bool('sp_require_voice', false),
            minSeeds: num('sp_min_seeds', 3),
            ratio: num('sp_bitrate_ratio', 60),
            maxSize: num('sp_max_size_gb', 0),
            priority: String(sget('sp_priority_mode', 'balanced')),
            wasmAudio: bool('sp_has_wasm_audio', true),
            merge: bool('sp_merge_parsers', true),
            avoidDts: bool('sp_avoid_dts', true),
            avoidDv: bool('sp_avoid_dv_only', true),
            preferHevc: bool('sp_prefer_hevc', true)
        };
    }

    function voicePoints(index, total, mode) {
        if (mode === 'voice') return (total - index) * 100;
        if (mode === 'quality') return Math.max(6, 18 - index * 3);
        /* баланс: максимум вместе с доп. дорожками (32) меньше разрыва 4K/1080p (35) */
        return Math.max(10, 28 - index * 5);
    }

    /* Оценка битрейта, который помещается в потолок. Не зависит от скорости:
       более быстрый канал не может уменьшить баллы раздачи. */
    function bitratePoints(res, bitrate) {
        if (res === 2160) {
            if (bitrate < 8) return -30;
            if (bitrate < 15) return 4;
            if (bitrate <= 35) return 12;
            if (bitrate <= 55) return 8;
            return 4;
        }
        if (res === 1080) {
            if (bitrate < 3) return -6;
            if (bitrate < 6) return 5;
            if (bitrate <= 25) return 10;
            return 7;
        }
        return Math.min(6, bitrate);
    }

    /* relax: во сколько раз можно превысить потолок битрейта (0 = без ограничения).
       Отсеянная раздача возвращается с полем rejected. */
    function scoreRelease(raw, ctx, cfg, mbps, relax) {
        var title = String(raw.Title || raw.title || '');
        var p = parseRelease(raw);
        var seeds = parseInt(raw.Seeders, 10) || 0;
        var size = parseFloat(raw.Size) || 0;
        var gb = size / 1073741824;
        var score = 0, why = [];

        function add(points, label) {
            if (!points) return;
            score += points;
            why.push((points > 0 ? '+' : '') + round1(points) + ' ' + label);
        }

        function reject(code, detail) {
            return { rejected: code, detail: detail, title: title, info: p, seeds: seeds, gb: gb };
        }

        if (!matchTitle(raw, ctx)) return reject('title', 'название или год не совпали');

        var seasons = parseSeasons(title, raw.info);
        var known = seasons === 'all' || seasons.length > 0;
        var episodes = 1;
        if (ctx.serial) {
            if (known && seasons !== 'all' && seasons.indexOf(ctx.season) === -1) return reject('season', 'другой сезон');
            episodes = countEpisodes(title, ctx, known ? seasons : []);
        } else if (known) return reject('title', 'это сериал, а не фильм');

        if (!(raw.MagnetUri || raw.Link)) return reject('link', 'нет ссылки');
        if (p.cam || p.disc || p.threeD) return reject('type', p.cam ? 'экранка' : p.disc ? 'образ диска' : '3D');
        if (seeds < cfg.minSeeds) return reject('seeds', 'сиды ' + seeds + ' < ' + cfg.minSeeds);
        if (!ctx.serial && cfg.maxSize > 0 && gb > cfg.maxSize) {
            return reject('size', round1(gb) + ' ГБ > лимита ' + cfg.maxSize + ' ГБ');
        }

        var ceiling = mbps * cfg.ratio / 100;
        var bitrate = size > 0 ? size * 8 / episodes / (ctx.minutes * 60) / 1000000 : 0;
        if (relax > 0 && bitrate > ceiling * relax) {
            return reject('bitrate', round1(bitrate) + ' Мбит/с > потолка ' + round1(ceiling));
        }

        var voice = null, voiceIndex = -1, matched = 0;
        each(cfg.voices, function (v, i) {
            if (v.re.test(p.audioText)) {
                matched++;
                if (!voice) { voice = v; voiceIndex = i; }
            }
        });
        if (cfg.requireVoice && !voice) return reject('voice', 'нет нужной озвучки');

        if (ctx.serial && !known && ctx.seasonCount > 1) add(-25, 'сезон не указан');

        if (cfg.quality === 'auto') {
            add(p.res ? RES_POINTS[p.res] || 0 : 5, (p.res || '?') + 'p');
        } else {
            var want = parseInt(cfg.quality, 10);
            var points = p.res === want ? 70 : !p.res ? 5 : p.res < want ? (p.res >= want / 2 ? 20 : 5) : 10;
            add(points, 'качество ' + (p.res || '?') + 'p');
        }

        if (voice) {
            add(voicePoints(voiceIndex, cfg.voices.length, cfg.priority), 'озвучка ' + voice.label);
            add(Math.min(4, (matched - 1) * 2), 'ещё дорожки');
        }

        /* потолок 20, чтобы тысячи сидов не перевешивали качество */
        add(Math.min(20, Math.log(seeds + 1) * 4.5), 'сиды ' + seeds);

        if (!bitrate) add(-10, 'размер неизвестен');
        else if (bitrate <= ceiling) add(bitratePoints(p.res, bitrate), 'битрейт ' + round1(bitrate));
        else add(-40 - Math.min(80, (bitrate / ceiling - 1) * 60), 'битрейт ' + round1(bitrate) + ' выше потолка ' + round1(ceiling));

        if (p.res === 2160 && bitrate) {
            if ((p.release === 'WEB-DL' || p.release === 'BDRip') && bitrate >= 15 && bitrate <= 35 && bitrate <= ceiling) {
                add(6, 'оптимален для MonoServer');
            }
            if (bitrate > 55 || gb / episodes >= 60) add(-6, 'тяжёлый для MonoServer');
        }

        if (cfg.preferHevc && p.hevc) add(8, 'HEVC');
        if (p.hdr10) add(5, 'HDR10'); else if (p.hdr) add(3, 'HDR');
        add({ 'WEB-DL': 8, 'BDRip': 7, 'Remux': 3, 'WEBRip': 3, 'HDTV': -5, 'DVDRip': -10, 'HDRip': -3 }[p.release] || 0, p.release);
        if (p.av1) add(-5, 'AV1');

        if (cfg.avoidDts && (p.dts || p.truehd)) {
            var compatible = p.ac3 || p.eac3 || p.aac;
            add(cfg.wasmAudio ? (compatible ? -2 : -5) : (compatible ? -8 : -22), p.truehd ? 'TrueHD' : 'DTS');
        }
        if (cfg.avoidDv && p.dvOnly) add(-35, 'DV без HDR10');

        return {
            raw: raw,
            title: title,
            score: round1(score),
            why: why,
            info: p,
            seeds: seeds,
            gb: gb,
            bitrate: bitrate,
            episodes: episodes,
            voice: voice ? voice.label : ''
        };
    }

    function releaseKey(raw) {
        var m = String(raw.MagnetUri || '').match(/btih:([a-z0-9]+)/i);
        var hash = m ? m[1] : raw.InfoHash || raw.info_hash;
        if (hash) return String(hash).toLowerCase();
        return normalize(raw.Title || raw.title) + '|' + raw.Size;
    }

    /* одна раздача с разных зеркал: оставляем ту, где больше сидов */
    function dedupe(results) {
        var out = [], index = {};
        each(results, function (raw) {
            if (!raw) return;
            var key = '#' + releaseKey(raw);
            if (index[key] === undefined) {
                index[key] = out.length;
                out.push(raw);
            } else if ((parseInt(raw.Seeders, 10) || 0) > (parseInt(out[index[key]].Seeders, 10) || 0)) {
                out[index[key]] = raw;
            }
        });
        return out;
    }

    function rank(results, ctx, cfg, mbps) {
        var passes = [1.1, 1.5, 0];
        var unique = dedupe(results);
        var list, rejected;

        function sortList(a, b) { return b.score - a.score || b.seeds - a.seeds; }

        for (var i = 0; i < passes.length; i++) {
            list = [];
            rejected = [];
            each(unique, function (raw) {
                var c = scoreRelease(raw, ctx, cfg, mbps, passes[i]);
                if (c.rejected) rejected.push(c);
                else list.push(c);
            });
            if (list.length) {
                list.sort(sortList);
                return { list: list, relaxed: i, rejected: rejected };
            }
        }
        return { list: [], relaxed: 0, rejected: rejected || [] };
    }

    /* ================= Парсеры Jackett ================= */

    function fixUrl(url) {
        url = trim(url).replace(/\/+$/, '');
        if (!url) return '';
        if (!/^https?:\/\//i.test(url)) {
            var local = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(url);
            url = (local ? 'http://' : 'https://') + url;
        }
        return url;
    }

    function parserList() {
        var out = [], seen = {};

        function add(url, key) {
            url = fixUrl(url);
            if (!url) return;
            var id = url.replace(/^https?:\/\//i, '').toLowerCase();
            if (seen[id]) return;
            seen[id] = true;
            if (!key && /jacred\.stream/i.test(url)) key = 'pp';
            out.push({ url: url, key: trim(key) });
        }

        var two = sget('parser_use_link', 'one') === 'two';
        var own = sget(two ? 'jackett_url_two' : 'jackett_url', '');
        add(own, sget(two ? 'jackett_key_two' : 'jackett_key', ''));
        add(sget('parser_torrent_url', ''), '');

        each(String(sget('sp_parsers', PARSERS_DEFAULT)).split(','), function (item) {
            var pair = item.split('|');
            add(pair[0], pair[1]);
        });
        return out;
    }

    function getJSON(url, done) {
        var xhr = new XMLHttpRequest();
        var finished = false;
        var guard;

        function finish(data) {
            if (finished) return;
            finished = true;
            clearTimeout(guard);
            done(data);
        }

        try {
            xhr.open('GET', url, true);
            xhr.timeout = PARSER_TIMEOUT;
            xhr.onload = function () {
                var json = null;
                if (xhr.status >= 200 && xhr.status < 300) {
                    try { json = JSON.parse(xhr.responseText); } catch (e) {}
                }
                finish(json);
            };
            xhr.onerror = xhr.ontimeout = function () { finish(null); };
            guard = setTimeout(function () {
                finish(null);
                try { xhr.abort(); } catch (e) {}
            }, PARSER_TIMEOUT + 500);
            xhr.send();
        } catch (e) {
            finish(null);
        }
    }

    function searchUrl(parser, ctx, query) {
        var movie = ctx.movie;
        var q = [
            'apikey=' + encodeURIComponent(parser.key),
            'Query=' + encodeURIComponent(query),
            'title=' + encodeURIComponent(movie.title || movie.name || ''),
            'title_original=' + encodeURIComponent(movie.original_title || movie.original_name || ''),
            'year=' + (ctx.year || ''),
            'is_serial=' + (ctx.serial ? 2 : 1)
        ];
        if (ctx.serial) q.push('season=' + ctx.season);
        return parser.url + '/api/v2.0/indexers/all/results?' + q.join('&');
    }

    /* Все запросы к одному зеркалу параллельно; null — зеркало не ответило */
    function fetchParser(parser, ctx, queries, done) {
        var left = queries.length;
        var found = [];
        var alive = false;

        if (!left) return done(null);
        each(queries, function (query) {
            getJSON(searchUrl(parser, ctx, query), function (json) {
                if (json && json.Results) {
                    alive = true;
                    found = found.concat(json.Results);
                    log(parser.url, '"' + query + '"', json.Results.length, 'found');
                } else log('parser failed', parser.url, query);
                if (--left === 0) done(alive ? found : null);
            });
        });
    }

    /* Обычный режим: первое зеркало с подходящими раздачами.
       Объединение: первые два живых зеркала, результаты складываются. */
    function search(ctx, cfg, mbps, done) {
        var parsers = parserList();
        var queries = [];
        var all = [];
        var next = 0, pending = 0, alive = 0;
        var merge = cfg.merge && (cfg.quality === 'auto' || cfg.quality === '2160p');
        var need = merge ? 2 : 1;
        var finished = false;

        each([ctx.movie.original_title || ctx.movie.original_name, ctx.movie.title || ctx.movie.name], function (q) {
            if (q && queries.indexOf(q) === -1) queries.push(q);
        });

        function settle() {
            if (finished || pending > 0) return;
            var ranked = rank(all, ctx, cfg, mbps);
            /* ничего не подошло — пробуем следующее зеркало */
            if (!ranked.list.length && next < parsers.length) {
                need = alive + 1;
                return launch();
            }
            finished = true;
            log('total', all.length, 'from', alive, 'mirrors,', ranked.list.length, 'fit');
            done(ranked, alive > 0);
        }

        function launch() {
            var batch = [];
            while (alive + pending < need && next < parsers.length) {
                batch.push(parsers[next++]);
                pending++;
            }
            if (!batch.length) return settle();
            noty('Поиск раздач: ' + batch.map(function (p) { return p.url.replace(/^https?:\/\//, ''); }).join(', '));
            each(batch, function (parser) {
                fetchParser(parser, ctx, queries, function (results) {
                    pending--;
                    if (results) {
                        alive++;
                        all = all.concat(results);
                    }
                    if (alive + pending < need && next < parsers.length) launch();
                    else settle();
                });
            });
        }

        launch();
    }

    /* ================= Запуск ================= */

    function ensureTorrServer() {
        var two = sget('torrserver_use_link', 'one') === 'two';
        var url = sget(two ? 'torrserver_url_two' : 'torrserver_url', '') ||
            sget('torrserver_url', '') || sget('torrserver_url_two', '');
        if (!url) {
            sset('torrserver_url', TORRSERVER_DEFAULT);
            sset('torrserver_use_link', 'one');
            noty('TorrServer не был задан, указан ' + TORRSERVER_DEFAULT);
        }
    }

    function openList(ctx) {
        var movie = ctx.movie;
        var title = movie.title || movie.name;
        Lampa.Activity.push({
            url: '',
            title: 'Торренты',
            component: 'torrents',
            search: title,
            search_one: title,
            search_two: movie.original_title || movie.original_name,
            movie: movie,
            page: 1
        });
    }

    function play(candidate, ctx) {
        var raw = candidate.raw;
        var movie = ctx.movie;
        var prev = controllerName();
        var poster = movie.img || '';

        if (!poster && movie.poster_path && Lampa.Api && Lampa.Api.img) poster = Lampa.Api.img(movie.poster_path);

        var element = {
            Title: candidate.title,
            title: candidate.title,
            MagnetUri: raw.MagnetUri,
            Link: raw.Link,
            Size: raw.Size,
            Seeders: raw.Seeders,
            Tracker: raw.Tracker,
            poster: poster
        };

        if (!Lampa.Torrent || !Lampa.Torrent.start) return openList(ctx);

        ensureTorrServer();
        autoplay = !ctx.serial && bool('sp_autoplay', true) ? { until: Date.now() + 120000, files: [], timer: null } : null;

        try {
            if (movie.id && Lampa.Favorite && Lampa.Favorite.add) Lampa.Favorite.add('history', movie, 100);
            Lampa.Torrent.start(element, movie);
            if (Lampa.Torrent.back) {
                Lampa.Torrent.back(function () {
                    autoplay = null;
                    toggle(prev);
                });
            }
        } catch (e) {
            log('start', e);
            autoplay = null;
            openList(ctx);
        }
    }

    /* Фильм: после появления списка файлов сами жмём на главный файл */
    function onTorrentFile(e) {
        if (!autoplay || e.type !== 'render' || !e.item) return;
        if (Date.now() > autoplay.until) { autoplay = null; return; }

        var el = e.element || {};
        autoplay.files.push({ item: e.item, size: parseFloat(el.length || el.size) || 0 });
        clearTimeout(autoplay.timer);
        autoplay.timer = setTimeout(function () {
            if (!autoplay) return;
            var files = autoplay.files.sort(function (a, b) { return b.size - a.size; });
            autoplay = null;
            /* несколько крупных файлов (сборник) — оставляем выбор пользователю */
            if (files.length === 1 || (files[1].size > 0 && files[0].size > files[1].size * 3)) {
                files[0].item.trigger('hover:enter');
            }
        }, 600);
    }

    function reasonText(c) {
        var p = c.info;
        var video = [p.hevc ? 'HEVC' : p.avc ? 'AVC' : p.av1 ? 'AV1' : '',
            p.hdr10 ? 'HDR10' : p.hdr ? 'HDR' : '', p.dv ? 'DV' : ''].filter(function (x) { return !!x; }).join(' ');
        return [
            (p.res || '?') + 'p',
            round1(c.gb) + ' ГБ' + (c.episodes > 1 ? ' (' + c.episodes + ' сер.)' : ''),
            c.bitrate ? '~' + round1(c.bitrate) + ' Мбит/с' : '',
            video,
            c.voice || 'озвучка ?',
            'сиды ' + c.seeds
        ].filter(function (x) { return !!x; }).join(' · ');
    }

    function describe(c) {
        return {
            title: reasonText(c),
            subtitle: c.score + ' б.' + (c.info.release ? ' · ' + c.info.release : '') + '<br>' +
                c.title.replace(/</g, '&lt;'),
            candidate: c
        };
    }

    function logTop(ranked, mbps, cfg) {
        var best = ranked.list[0];
        each(ranked.list.slice(0, 5), function (c, i) {
            log('#' + (i + 1), c.score, reasonText(c), '|', c.title, '|', c.why.join(', '));
        });
        log('потолок битрейта', round1(mbps * cfg.ratio / 100), 'Мбит/с, режим', cfg.priority);

        /* топ-3 потерянных 4K: отсеянные фильтрами и проигравшие из-за DV */
        var lost = (ranked.rejected || []).filter(function (r) { return r.info.res === 2160; });
        each(ranked.list, function (c) {
            if (c !== best && c.info.res === 2160 && c.info.dvOnly && cfg.avoidDv) {
                lost.push({ rejected: 'dv', detail: 'DV без HDR10, -35', title: c.title, info: c.info, seeds: c.seeds, gb: c.gb });
            }
        });
        function other(r) { return r.rejected === 'title' || r.rejected === 'season' ? 1 : 0; }
        lost.sort(function (a, b) { return other(a) - other(b) || b.seeds - a.seeds; });
        if (!lost.length) log('отсеянных 4K нет');
        each(lost.slice(0, 3), function (r) {
            log('4K отсеян [' + r.rejected + ']', r.detail, '|', round1(r.gb), 'ГБ, сиды', r.seeds, '|', r.title);
        });

        if (best && best.info.res !== 2160) {
            var k4 = ranked.list.filter(function (c) { return c.info.res === 2160; })[0];
            if (k4) log('лучший 4K проиграл:', k4.score, 'против', best.score, '|', k4.title, '|', k4.why.join(', '));
            else log('среди подходящих раздач 4K нет');
        }
    }

    function buildContext(movie, season) {
        var serial = !!(movie.number_of_seasons || movie.first_air_date || movie.original_name);
        var titles = [], episodes = {};

        each([movie.title, movie.original_title, movie.name, movie.original_name], function (t) {
            var n = normalize(t);
            if (n && titles.indexOf(n) === -1) titles.push(n);
        });
        each(movie.seasons, function (s) { episodes[s.season_number] = s.episode_count; });

        var runtime = serial ? (movie.episode_run_time && movie.episode_run_time[0]) : movie.runtime;

        return {
            movie: movie,
            serial: serial,
            season: season || 1,
            seasonCount: movie.number_of_seasons || 1,
            episodes: episodes,
            titles: titles,
            year: parseInt(String(movie.release_date || movie.first_air_date || '').slice(0, 4), 10) || 0,
            minutes: runtime > 0 ? runtime : serial ? 45 : 110
        };
    }

    function chooseSeason(movie, done) {
        var today = new Date().toISOString().slice(0, 10);
        var seasons = [];

        each(movie.seasons, function (s) {
            if (s.season_number > 0 && s.air_date && s.air_date <= today) seasons.push(s.season_number);
        });
        if (!seasons.length) {
            for (var i = 1; i <= (movie.number_of_seasons || 1); i++) seasons.push(i);
        }
        if (seasons.length === 1) return done(seasons[0]);

        var saved = sget('sp_seasons', {});
        if (typeof saved !== 'object') saved = {};
        var current = saved[movie.id] || seasons[seasons.length - 1];

        select('Выберите сезон', seasons.map(function (n) {
            return { title: 'Сезон ' + n, season: n, selected: n === current };
        }), function (item) {
            saved[movie.id] = item.season;
            sset('sp_seasons', saved);
            done(item.season);
        });
    }

    function smartPlay(movie, activity) {
        if (busy) return noty('Уже ищу, подождите…');

        var serial = !!(movie.number_of_seasons || movie.first_air_date || movie.original_name);
        busy = true;

        /* если пользователь ушёл с карточки, ничего не открываем */
        function stillHere() {
            try {
                var active = Lampa.Activity.active();
                return !activity || !active || active.activity === activity;
            } catch (e) {
                return true;
            }
        }

        function run(season) {
            var ctx = buildContext(movie, season);
            getSpeed(function (mbps, source) {
                if (!stillHere()) { busy = false; return; }
                var cfg = readSettings();
                log('speed', mbps, source, 'context', ctx.titles, ctx.year, ctx.serial ? 'S' + ctx.season : 'movie');

                search(ctx, cfg, mbps, function (ranked, responded) {
                    busy = false;
                    if (!stillHere()) return;

                    logTop(ranked, mbps, cfg);

                    if (!ranked.list.length) {
                        return select(responded ? 'Подходящих раздач нет' : 'Парсеры не отвечают', [
                            { title: 'Открыть список торрентов', open: true },
                            { title: 'Отмена' }
                        ], function (item) {
                            if (item.open) openList(ctx);
                        });
                    }

                    if (ranked.relaxed) noty('Под вашу скорость раздач нет — лимит битрейта ослаблен, возможна буферизация');

                    if (bool('sp_confirm', false)) {
                        select('Топ-3 раздачи', ranked.list.slice(0, 3).map(describe), function (item) {
                            play(item.candidate, ctx);
                        });
                    } else {
                        var best = ranked.list[0];
                        noty('Запускаю: ' + reasonText(best));
                        play(best, ctx);
                    }
                });
            });
        }

        try {
            if (serial) chooseSeason(movie, run);
            else run(0);
        } catch (e) {
            busy = false;
            log('error', e);
            noty('Умный запуск: ошибка, подробности в консоли');
        }
    }

    /* ================= Кнопка на карточке ================= */

    function addButton(activity, movie) {
        if (!activity || !activity.render || !movie || !bool('sp_enabled', true)) return;
        var render = activity.render();
        if (!render || render.find('.view--smart-play').length) return;

        var button = $('<div class="full-start__button selector view--smart-play">' + ICON +
            '<span>' + BUTTON_TITLE + '</span></div>');

        button.on('hover:enter', function () { smartPlay(movie, activity); });

        var box = render.find('.full-start-new__buttons').eq(0);
        if (!box.length) box = render.find('.full-start__buttons').eq(0);

        if (box.length) {
            var playButton = box.find('.button--play');
            if (playButton.length) playButton.eq(0).after(button);
            else box.prepend(button);
        } else {
            var torrent = render.find('.view--torrent');
            if (torrent.length) torrent.eq(0).before(button);
        }
    }

    function onFull(e) {
        if (e.type !== 'complite') return;
        try {
            addButton(e.object.activity, (e.data && e.data.movie) || (e.object && e.object.card));
        } catch (err) {
            log('button', err);
        }
    }

    /* ================= CSS: CUB Premium и лёгкий режим ================= */

    function setStyle(id, css) {
        var node = document.getElementById(id);
        if (!css) {
            if (node && node.parentNode) node.parentNode.removeChild(node);
            return;
        }
        if (!node) {
            node = document.createElement('style');
            node.id = id;
            (document.head || document.body).appendChild(node);
        }
        node.textContent = css;
    }

    function applyCss() {
        try {
            var hide = '';
            if (bool('sp_hide_cub', false)) {
                hide = CUB_SELECTORS + ' { display: none !important; }';
                /* отдельным правилом: ошибка в своём селекторе не сломает основное */
                var extra = trim(sget('sp_hide_cub_extra', '')).replace(/[{}<]/g, '');
                if (extra) hide += '\n' + extra + ' { display: none !important; }';
            }
            setStyle('sp-hide-cub', hide);

            setStyle('sp-lite-css', !bool('sp_lite_css', false) ? '' : [
                '*, *:before, *:after { -webkit-backdrop-filter: none !important; backdrop-filter: none !important;' +
                    ' text-shadow: none !important; box-shadow: none !important; }',
                '.card, .card *, .selector, .selector *, .menu__item { transition: none !important; animation-duration: 0s !important; }',
                '.card__blur, .full-start__background.blur { -webkit-filter: none !important; filter: none !important; }',
                '.card.focus .card__view, .card.hover .card__view { outline: .3em solid #fff !important; outline-offset: .2em; }',
                '.full-start__button.focus, .settings-param.focus, .selectbox-item.focus { outline: .2em solid #fff !important; }'
            ].join('\n'));
        } catch (e) {
            log('css', e);
        }
    }

    /* настройка 1.0 с лимитом 25 ГБ резала 4K — один раз снимаем его */
    function migrate() {
        if (bool('sp_migrated_200', false)) return;
        if (String(sget('sp_max_size_gb', '')) === '25') sset('sp_max_size_gb', '0');
        sset('sp_migrated_200', 'true');
    }

    /* ================= Настройки ================= */

    function param(name, type, def, label, description, extra) {
        var data = {
            component: COMPONENT,
            param: { name: name, type: type, 'default': def },
            field: { name: label }
        };
        if (description) data.field.description = description;
        for (var key in extra || {}) {
            if (key === 'onChange' || key === 'onRender') data[key] = extra[key];
            else data.param[key] = extra[key];
        }
        Lampa.SettingsApi.addParam(data);
    }

    function values(list, labels) {
        var out = {};
        each(list, function (v, i) { out[v] = labels ? labels[i] : String(v); });
        return out;
    }

    function updateSettings() {
        if (Lampa.Settings && Lampa.Settings.update) Lampa.Settings.update();
    }

    function addSettings() {
        if (!Lampa.SettingsApi || !Lampa.SettingsApi.addComponent || !Lampa.SettingsApi.addParam) return;

        Lampa.SettingsApi.addComponent({ component: COMPONENT, name: BUTTON_TITLE, icon: ICON });

        param('sp_enabled', 'trigger', true, 'Кнопка «Умный запуск»', 'Применится при следующем открытии карточки');
        param('sp_confirm', 'trigger', false, 'Подтверждать выбор', 'Показывать топ-3 вместо мгновенного старта');
        param('sp_autoplay', 'trigger', true, 'Сразу включать фильм', 'Пропускать список файлов, если главный файл один');
        param('sp_quality', 'select', 'auto', 'Целевое качество', 'Авто — максимум, который тянет скорость', {
            values: values(['auto', '2160p', '1080p', '720p'], ['Авто', '2160p', '1080p', '720p'])
        });
        param('sp_voice_priority', 'input', VOICES_DEFAULT, 'Приоритет озвучки', 'Через запятую, первый важнее', {
            values: '', placeholder: VOICES_DEFAULT
        });
        param('sp_require_voice', 'trigger', false, 'Только с этими озвучками', 'Остальные раздачи отбрасывать');
        param('sp_priority_mode', 'select', 'balanced', 'Режим приоритета', 'Что важнее: картинка или озвучка', {
            values: values(['quality', 'balanced', 'voice'], ['Качество важнее', 'Баланс', 'Озвучка важнее'])
        });
        param('sp_min_seeds', 'select', '3', 'Минимум сидов', '', { values: values([1, 3, 5, 10, 20]) });
        param('sp_bitrate_ratio', 'select', '60', 'Запас по скорости', 'Доля скорости, доступная битрейту', {
            values: values([40, 50, 60, 70, 80], ['40%', '50%', '60%', '70%', '80%'])
        });
        param('sp_max_size_gb', 'select', '0', 'Макс. размер фильма', 'Без лимита: решает битрейт и скорость сети', {
            values: values([0, 5, 10, 15, 25, 45, 60, 90],
                ['Без лимита', '5 ГБ', '10 ГБ', '15 ГБ', '25 ГБ', '45 ГБ', '60 ГБ', '90 ГБ'])
        });
        param('sp_avoid_dts', 'trigger', true, 'Избегать DTS и TrueHD', 'Samsung их не декодирует');
        param('sp_has_wasm_audio', 'trigger', true, 'Установлен WASM-звук', 'DTS и TrueHD почти не штрафуются');
        param('sp_avoid_dv_only', 'trigger', true, 'Избегать DV без HDR10', 'Иначе возможны неверные цвета');
        param('sp_prefer_hevc', 'trigger', true, 'Предпочитать HEVC', '');
        param('sp_speed_ttl_min', 'select', '30', 'Перемерять скорость', '', {
            values: values([15, 30, 60, 0], ['Каждые 15 мин', 'Каждые 30 мин', 'Каждые 60 мин', 'Только вручную'])
        });
        param('sp_speed_manual', 'input', '0', 'Скорость вручную, Мбит/с', '0 — измерять автоматически', {
            values: '', placeholder: '0'
        });

        param('sp_speed_url', 'input', '', 'Свой адрес для замера', 'Необязательно. {bytes} или {mb} — размер', {
            values: '', placeholder: 'https://…'
        });

        var testing = false;
        param('sp_speed_test_btn', 'button', '', 'Измерить скорость сейчас', speedText(), {
            onRender: function (item) {
                item.find('.settings-param__descr').text(speedText());
            },
            onChange: function () {
                if (testing) return;
                testing = true;
                noty('Измеряю скорость…');
                measureSpeed(function (result) {
                    testing = false;
                    if (!result) return noty('Замер не удался. Можно задать скорость вручную');
                    noty(speedText());
                    $('[data-name="sp_speed_test_btn"] .settings-param__descr').text(speedText());
                });
            }
        });

        param('sp_merge_parsers', 'trigger', true, 'Искать по всем зеркалам', 'Объединять два зеркала (Авто и 2160p)');
        param('sp_parsers', 'input', PARSERS_DEFAULT, 'Зеркала Jackett', 'Через запятую, ключ после знака |', {
            values: '', placeholder: PARSERS_DEFAULT
        });
        param('sp_parsers_reset', 'button', '', 'Сбросить зеркала', 'jac.black, jac.red, jacred.stream', {
            onChange: function () {
                sset('sp_parsers', PARSERS_DEFAULT);
                noty('Зеркала сброшены');
                updateSettings();
            }
        });
        param('sp_hide_cub', 'trigger', false, 'Скрыть CUB Premium', 'Убрать промо-плашки', {
            onChange: function () { setTimeout(applyCss, 0); }
        });
        param('sp_hide_cub_extra', 'input', '', 'Ещё скрывать (CSS-селекторы)', 'Через запятую, если плашка осталась', {
            values: '', placeholder: '.class-name',
            onChange: function () { setTimeout(applyCss, 0); }
        });
        param('sp_lite_css', 'trigger', false, 'Лёгкий режим интерфейса', 'Без blur, теней и анимаций карточек', {
            onChange: function () { setTimeout(applyCss, 0); }
        });
    }

    /* ================= Инициализация ================= */

    function backgroundSpeed() {
        var ttl = num('sp_speed_ttl_min', 30);
        if (!bool('sp_enabled', true) || ttl === 0 || num('sp_speed_manual', 0) > 0 || busy) return;
        /* не мешаем воспроизведению и буферизации */
        try {
            if (Lampa.Player && Lampa.Player.opened && Lampa.Player.opened()) return;
            if (document.querySelector('.player, .modal .torrent-files, .modal .modal-loading')) return;
        } catch (e) {}
        var cache = cachedSpeed();
        if (!cache || Date.now() - cache.time >= ttl * 60000) measureSpeed();
    }

    function start() {
        if (!window.Lampa || !Lampa.Storage || !Lampa.Listener) return log('Lampa API недоступен');

        try { migrate(); } catch (e) { log('migrate', e); }
        applyCss();
        try { addSettings(); } catch (e) { log('settings', e); }

        Lampa.Listener.follow('full', onFull);
        Lampa.Listener.follow('torrent_file', onTorrentFile);

        /* плагин мог загрузиться, когда карточка уже открыта */
        try {
            var active = Lampa.Activity.active();
            if (active && active.component === 'full') addButton(active.activity, active.card);
        } catch (e) {}

        setTimeout(backgroundSpeed, 20000);
        setInterval(backgroundSpeed, 5 * 60000);

        log('ready', VERSION);
    }

    /* для отладки из DevTools */
    window.SmartPlayDebug = {
        version: VERSION,
        parse: parseRelease,
        seasons: parseSeasons,
        context: buildContext,
        settings: readSettings,
        rank: rank,
        speed: measureSpeed
    };

    if (window.appready) start();
    else if (window.Lampa && Lampa.Listener) {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') start();
        });
    } else window.plugin_smart_play_ready = false;
})();
