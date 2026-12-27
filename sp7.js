(function (window) {
    'use strict';

    var VERSION = '2.6.11';
    var loaded = window.plugin_smart_play_ready;
    if (loaded) {

        if (loaded === true && window.Lampa && window.Lampa.Noty) {
            window.Lampa.Noty.show('Smart Play: активна старая версия — удалите sp3.js в расширениях');
        } else if (loaded !== VERSION && window.Lampa && window.Lampa.Noty) {
            window.Lampa.Noty.show('Smart Play ' + loaded + ' уже активен — удалите старый sp5.js в расширениях');
        }
        return;
    }
    window.plugin_smart_play_ready = VERSION;

    var COMPONENT = 'smart_play';
    var TORRSERVER_DEFAULT = 'http://127.0.0.1:8099';
    var PARSERS_DEFAULT = 'https://jac.black, https://jac.red, https://jacred.stream|pp';
    var VOICES_DEFAULT = 'ukr,укр,дубляж,dub,hdrezka,rhs,lostfilm,orig,eng';
    var PREFS = 'smart_play_prefs';
    var PARSERS_UA = 'https://jackettua.mooo.com|ua, https://lampaua.mooo.com|1, ' +
        'http://jackukr.spawn.pp.ua|2, http://jack.spawn.pp.ua|2';
    var PARSERS_MAIN = 'https://jac.black, https://jac.red, https://jacred.stream|pp, https://jacred.su, ' +
        'https://jacred.pro, https://crab.rip, https://jac.stull.xyz|1, https://jacred.viewbox.dev|viewbox, ' +
        'https://lampa.app|1, https://jr.maxvol.pro, https://jac.maxvol.pro|1, https://trs.my.to:9118, https://jacred.my.to';
    var PARSER_FANOUT = 6;
    var BRIDGE_DEFAULT = 'https://parserbridge.lampame.v6.rocks/{url}';
    var HEALTH_TIMEOUT = 4000;
    var HEALTH_DEAD_TTL = 10 * 60 * 1000;
    var HEALTH_OK_TTL = 6 * 60 * 60 * 1000;
    var HEALTH_REFRESH = 30 * 60 * 1000;
    var SOURCE_BONUS_DEFAULT = 150;
    var DV_CODECS = ['dvh1.08.06', 'dvhe.08.06', 'dvh1.05.06', 'dvhe.05.06'];
    var VOICE_CHOICES = ['ukr', 'dub', 'rhs', 'hdrezka', 'lostfilm', 'jaskier', 'newstudio', 'tvshows', 'kubik', 'alexfilm', 'baibako', 'amedia', 'kuraj', 'coldfilm', 'postmodern', 'ledoyen', 'taktreba', 'goblin', 'gavrilov', 'serbin', 'orig', 'eng'];
    var SPEED_URLS = [
        'https://speed.cloudflare.com/__down?bytes={bytes}',
        'https://de1.backend.librespeed.org/garbage.php?cors=true&ckSize={mb}',
        'https://de4.backend.librespeed.org/garbage.php?cors=true&ckSize={mb}'
    ];
    var SPEED_TIMEOUT = 8000;
    var SPEED_DEADLINE = 18000;
    var SPEED_SAMPLES = 3;
    var SPEED_MIN_BYTES = 750000;
    var PARSER_TIMEOUT = 7000;
    var MIRROR_GRACE = 2500;
    var GOOD_SOURCE_TTL = 14 * 24 * 60 * 60 * 1000;
    var GOOD_SOURCE_MAX = 80;
    var SPEED_CHECK_SEC_DEFAULT = 12;
    var SPEED_TOLERANCE_DEFAULT = 35;
    var SERVER_PING_TIMEOUT = 3000;
    var SEARCH_GUARD = 60000;
    var BAD_HASH_TTL = 24 * 60 * 60 * 1000;
    var BAD_HOST_TTL = 24 * 60 * 60 * 1000;
    var BAD_HOST_MAX = 100;
    var ONLINE_TIMEOUT_DEFAULT = 15;
    var MAX_ONLINE_RETRIES = 4;
    var RU_HOST_RE = /\.(ru|su|рф|xn--p1ai)$/i;
    var SEARCH_CACHE_TTL = 10 * 60 * 1000;
    var SEARCH_CACHE_MAX = 10;
    var BAD_HASH_MAX = 100;
    var SERIES_VOICE_MAX = 50;
    var SEASONS_MAX = 100;
    var MAX_AUTO_RETRIES = 3;
    var RES_TIER = { 2160: 4, 1080: 3, 720: 2, 480: 1 };
    var RES_BITRATE_OPT = {
        2160: [25, 40],
        1080: [12, 25],
        720: [6, 10],
        480: [2, 4]
    };
    var RES_MIN_BITRATE = { 2160: 8, 1080: 3, 720: 1.2 };
        var SOURCE_POINTS = { 'Remux': 40, 'BDRip': 40, 'WEB-DL': 35, 'WEBRip': 15, 'HDTV': 10 };
    var LUMIO_DEFAULT_HOST = 'https://beta.mitsu.tv/api';
    var LUMIO_VIP_HOST = 'https://vip.mitsu.tv/api';
    var LUMIO_BALANCERS_DEFAULT = 'uafilm,phantom,hdvb,zetflix,veoveo,cdnvideohub,videohub,vkvideo';
    var LUMIO_BALANCER_POINTS = {
        'uafilm': 35,
        'phantom': 35,
        'zetflix': 30,
        'hdvb': 25,
        'veoveo': 25,
        'cdnvideohub': 20,
        'videohub': 20,
        'vkvideo': 10,
        'vk': 10,
        'kinotochka': 10,
        'filmix': 0
    };
    var NON_MOVIE_RE = /(^|[^a-zа-яіїєґ])(обзор|трейлер|тизер|реакци[яи]|разбор|пересказ|саундтрек|официальный ролик|момент из фильма|лучшие моменты|отрывок|интервью|trailer|teaser|review|recap|soundtrack|ost|clip|scene|making of|behind the scenes|explained)(?![a-zа-яіїєґ])/i;
    var FEEDBACK_TTL = 30 * 24 * 60 * 60 * 1000;
    var FEEDBACK_MAX = 120;
    var LUMIO_TIMEOUT = 7000;
    var LUMIO_MAX_DEPTH = 2;
    var LUMIO_MIN_MBPS = { 2160: 18, 1080: 3.5, 720: 1.5, 480: 0 };
    var LUMIO_HLS_BITRATE_SCORE = { 2160: 100, 1080: 100, 720: 70, 480: 40 };
    var CUB_SELECTORS = '.open--premium, .settings--account-premium, .button--subscribe, ' +
        '.selectbox-item__lock, .card__premium, .premium-banner, .ad-server';
    var FALLBACK_MBPS = 90;
    var BUTTON_TITLE = 'Умный запуск';
    var ICON = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" fill="currentColor"/></svg>';

    var busy = false;
    var busyTimer = null;
    var busyActivity = null;
    var job = 0;
    var speedBusy = false;
    var speedStale = false;
    var netGeneration = 0;
    var speedQueue = [];
    var autoplay = null;
    var activeSession = null;
    var searchCache = [];
    var memStore = {};
    var dvCache = null;
    var paramTarget = COMPONENT;
    var sessionBad = {};
    var sessionBadHosts = {};
    var lastLumioDiag = '';

    function log() {
        var args = ['[SmartPlay]'];
        for (var i = 0; i < arguments.length; i++) args.push(arguments[i]);
        if (window.console && window.console.log) window.console.log.apply(window.console, args);
    }

    function noty(text) {
        var L = window.Lampa;
        if (L && L.Noty && L.Noty.show) L.Noty.show(text);
        else log(text);
    }

    function trim(s) {
        return String(s === undefined || s === null ? '' : s).replace(/^\s+|\s+$/g, '');
    }

    function clamp(v, lo, hi) {
        return v < lo ? lo : v > hi ? hi : v;
    }

    function sget(key, def) {
        if (memStore.hasOwnProperty(key)) return memStore[key];
        try {
            var v = window.Lampa.Storage.get(key, def);
            return v === undefined || v === null || v === '' ? def : v;
        } catch (e) {
            return def;
        }
    }

    function sset(key, value) {
        try {
            window.Lampa.Storage.set(key, value);
            delete memStore[key];
        } catch (e) {

            memStore[key] = value;
            log('storage', e);
        }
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

    function isOffline() {
        return !!(window.navigator && window.navigator.onLine === false);
    }

    function toggle(name) {
        try { window.Lampa.Controller.toggle(name || 'content'); } catch (e) { log('controller', e); }
    }

    function controllerName() {
        try { return window.Lampa.Controller.enabled().name; } catch (e) { return 'content'; }
    }

    function releaseBusy() {
        busy = false;
        busyActivity = null;
        clearTimeout(busyTimer);
    }

    function select(title, items, onSelect) {
        var prev = controllerName();
        var L = window.Lampa;
        if (!L.Select || !L.Select.show) return onSelect(items[0]);
        L.Select.show({
            title: title,
            items: items,
            onSelect: function (item) {
                toggle(prev);
                onSelect(item);
            },
            onBack: function () {
                releaseBusy();
                toggle(prev);
            }
        });
    }

    function loadJsonMap(key) {
        var raw = sget(key, {});
        if (typeof raw === 'string') {
            try { raw = JSON.parse(raw); } catch (e) { raw = {}; }
        }

        return raw && typeof raw === 'object' && Object.prototype.toString.call(raw) !== '[object Array]' ? raw : {};
    }

    function pruneMap(map, ttl, maxEntries) {
        var now = Date.now();
        var keys = [];
        for (var k in map) {
            if (!map.hasOwnProperty(k)) continue;
            var entry = map[k];
            var ts = typeof entry === 'number' ? entry : (entry && entry.time) || 0;
            if (ttl > 0 && now - ts > ttl) delete map[k];
            else keys.push({ key: k, ts: ts });
        }
        if (keys.length > maxEntries) {
            keys.sort(function (a, b) { return a.ts - b.ts; });
            var drop = keys.length - maxEntries;
            for (var i = 0; i < drop; i++) delete map[keys[i].key];
        }
        return map;
    }

    function getBadHashes() {
        var map = pruneMap(loadJsonMap('sp_bad_hashes'), BAD_HASH_TTL, BAD_HASH_MAX);
        for (var k in sessionBad) {
            if (sessionBad.hasOwnProperty(k) && Date.now() - sessionBad[k] <= BAD_HASH_TTL) map[k] = sessionBad[k];
        }
        return map;
    }

    function markBadHash(id) {
        if (!id) return;
        sessionBad[id] = Date.now();
        sset('sp_bad_hashes', pruneMap(getBadHashes(), BAD_HASH_TTL, BAD_HASH_MAX));
        log('marked bad release', id);
    }

    function getSavedSeriesVoice(movieId) {
        if (!movieId) return null;
        var item = loadJsonMap('sp_series_voice')[String(movieId)];
        return item && item.key ? item : null;
    }

    function saveSeriesVoice(movieId, voiceKey, voiceLabel) {
        if (!movieId || !voiceKey) return;
        var map = loadJsonMap('sp_series_voice');
        map[String(movieId)] = { key: voiceKey, label: voiceLabel || voiceKey, time: Date.now() };
        sset('sp_series_voice', pruneMap(map, 0, SERIES_VOICE_MAX));
    }

    function escHtml(s) {
        return String(s === undefined || s === null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function originOf(url) {
        var m = trim(url || '').match(/^(https?):\/\/([^\/?#\\@]+)(?=[\/?#]|$)/i);
        return m ? (m[1] + '://' + m[2]).toLowerCase() : '';
    }

    function streamHost(url) {
        var o = originOf(url);
        if (!o) return '';
        var m = o.match(/^https?:\/\/([^:]+)/i);
        return m ? m[1].toLowerCase() : '';
    }

    function isRuHost(host) {
        return !!(host && RU_HOST_RE.test(host));
    }

    function getBadHosts() {
        var map = pruneMap(loadJsonMap('sp_bad_hosts'), BAD_HOST_TTL, BAD_HOST_MAX);
        for (var k in sessionBadHosts) {
            if (sessionBadHosts.hasOwnProperty(k) && Date.now() - sessionBadHosts[k] <= BAD_HOST_TTL) map[k] = sessionBadHosts[k];
        }
        return map;
    }

    function markBadHost(host) {
        host = lower(trim(host || ''));
        if (!host) return;
        sessionBadHosts[host] = Date.now();
        sset('sp_bad_hosts', pruneMap(getBadHosts(), BAD_HOST_TTL, BAD_HOST_MAX));
        log('marked bad host', host);
    }

    function getGoodSources() {
        return pruneMap(loadJsonMap('sp_good_sources'), GOOD_SOURCE_TTL, GOOD_SOURCE_MAX);
    }

    function recordSourceResult(sourceKey, ok) {
        sourceKey = lower(trim(sourceKey || ''));
        if (!sourceKey) return;
        var map = getGoodSources();
        var e = map[sourceKey] || { ok: 0, fail: 0, time: Date.now() };
        if (ok) e.ok = (e.ok || 0) + 1;
        else e.fail = (e.fail || 0) + 1;
        e.time = Date.now();
        map[sourceKey] = e;
        sset('sp_good_sources', pruneMap(map, GOOD_SOURCE_TTL, GOOD_SOURCE_MAX));
        log('source trust', sourceKey, 'ok=' + e.ok, 'fail=' + e.fail);
    }

    function sourceTrustScore(sourceKey) {
        sourceKey = lower(trim(sourceKey || ''));
        if (!sourceKey) return 0;
        var e = getGoodSources()[sourceKey];
        if (!e) return 0;
        var ok = e.ok || 0, fail = e.fail || 0;
        if (ok + fail < 1) return 0;
        var rate = (ok + 1) / (ok + fail + 2);
        return Math.round((rate - 0.5) * 120);
    }

    function checkSpeedMatch(actualMbps, requiredMbps, testedMbps, cfg) {
        var tol = clamp(((cfg && cfg.speedTolerance) || SPEED_TOLERANCE_DEFAULT) / 100, 0.1, 0.8);
        var req = requiredMbps > 0 ? requiredMbps : 0;
        var test = testedMbps > 0 ? testedMbps : 0;
        var minForFilm = req > 0 ? req * (1 - tol * 0.35) : 0;
        var minFromTest = test > 0 ? test * Math.max(0.15, 0.35 - tol * 0.25) : 0;
        var floor = req > 0 ? minForFilm : minFromTest;
        if (floor <= 0) return { ok: true, actual: round1(actualMbps), floor: 0, required: 0, tested: round1(test), ratio: 1 };
        return {
            ok: actualMbps >= floor,
            actual: round1(actualMbps),
            floor: round1(floor),
            required: round1(req),
            tested: round1(test),
            ratio: test > 0 ? round1(actualMbps / test) : 0
        };
    }

    function getUserFeedback() {
        return pruneMap(loadJsonMap('sp_user_feedback'), FEEDBACK_TTL, FEEDBACK_MAX);
    }

    function recordUserFeedback(sourceKey, host, delta) {
        var map = getUserFeedback();
        var now = Date.now();
        function add(k) {
            k = lower(trim(k || ''));
            if (!k) return;
            var e = map[k] || { sum: 0, count: 0, time: now };
            e.sum = (e.sum || 0) + delta;
            e.count = (e.count || 0) + 1;
            e.time = now;
            map[k] = e;
        }
        if (sourceKey) add(sourceKey);
        if (host) add('host:' + host);
        sset('sp_user_feedback', pruneMap(map, FEEDBACK_TTL, FEEDBACK_MAX));
        if (delta <= -2 && host) markBadHost(host);
        log('user feedback', sourceKey, host, 'delta=' + delta);
    }

    function userFeedbackScore(key) {
        key = lower(trim(key || ''));
        if (!key) return 0;
        var e = getUserFeedback()[key];
        if (!e || !e.count) return 0;
        return Math.round(clamp((e.sum / e.count) * 40, -80, 80));
    }

    function promptFeedback(candidate, ctx) {
        if (!candidate || !bool('sp_ask_feedback', true)) return;
        var srcKey = candidate.source === 'lumio'
            ? (candidate.balancer ? 'lumio:' + candidate.balancer : '')
            : (candidate.raw && candidate.raw.Tracker ? 'tracker:' + lower(trim(candidate.raw.Tracker)) : '');
        var host = candidate.source === 'lumio' ? (candidate.host || '') : '';
        var label = escHtml(candidate.source === 'lumio' ? ('Lumio (' + (candidate.balancer || 'online') + ')') : ((candidate.raw && candidate.raw.Tracker) || 'Торрент'));
        select('Оцените качество: ' + label, [
            { title: 'Отлично (качество и скорость)', delta: 2 },
            { title: 'Нормально', delta: 1 },
            { title: 'Плохое качество / озвучка', delta: -1 },
            { title: 'Тормозило / не то видео (обзор)', delta: -2 },
            { title: 'Пропустить', skip: true }
        ], function (item) {
            if (item && !item.skip) {
                recordUserFeedback(srcKey, host, item.delta);
                noty('Спасибо! Статистика для ' + label + ' обновлена');
            }
        });
    }

    function clearCaches() {
        searchCache = [];
        sessionBad = {};
        sessionBadHosts = {};
        sset('sp_bad_hashes', {});
        sset('sp_bad_hosts', {});
        sset('sp_good_sources', {});
        sset('sp_user_feedback', {});
        log('search cache, bad hashes, bad hosts, good sources and feedback cleared');
    }

    function searchCacheKey(ctx, need, parsers) {
        var mirrors = [];
        each(parsers, function (p) { mirrors.push(p.url + '|' + p.key); });
        return [ctx.serial ? 'S' : 'M', ctx.movie.id || ctx.titles[0] || '', ctx.season || 0, need, mirrors.join(',')].join('|');
    }
    function getSearchCache(key) {
        var now = Date.now();
        for (var i = searchCache.length - 1; i >= 0; i--) {
            if (now - searchCache[i].time > SEARCH_CACHE_TTL) {
                searchCache.splice(i, 1);
            } else if (searchCache[i].key === key) {
                return searchCache[i];
            }
        }
        return null;
    }

    function setSearchCache(key, results, alive) {
        var now = Date.now();
        for (var i = searchCache.length - 1; i >= 0; i--) {
            if (searchCache[i].key === key || now - searchCache[i].time > SEARCH_CACHE_TTL) {
                searchCache.splice(i, 1);
            }
        }
        searchCache.push({ key: key, results: results, alive: alive, time: now });
        while (searchCache.length > SEARCH_CACHE_MAX) searchCache.shift();
    }

    function speedUrl(template, bytes) {
        var url = template.replace('{bytes}', bytes).replace('{mb}', Math.max(1, Math.round(bytes / 1000000)));
        return url + (url.indexOf('?') === -1 ? '?' : '&') + '_=' + Date.now();
    }

    function median(list) {
        var s = list.slice(0).sort(function (a, b) { return a - b; });

        return s.length ? s[(s.length - 1) >> 1] : 0;
    }

    function download(template, bytes, done) {
        var xhr;
        var start = Date.now();
        var firstTime = 0, firstBytes = 0, lastTime = 0, received = 0;
        var finished = false;
        var guard;

        function finish(ok) {
            if (finished) return;
            finished = true;
            clearTimeout(guard);

            var end = ok ? Date.now() : lastTime;
            var mbps = 0;

            if (received >= SPEED_MIN_BYTES) {
                if (firstTime && received - firstBytes > 500000 && end - firstTime > 100) {
                    mbps = (received - firstBytes) * 8 / ((end - firstTime) / 1000) / 1000000;
                } else if (end > start) {
                    mbps = received * 8 / ((end - start) / 1000) / 1000000;
                }
            }
            done(mbps > 0 ? mbps : 0);
        }

        try {
            xhr = new window.XMLHttpRequest();
            xhr.open('GET', speedUrl(template, bytes), true);
            xhr.responseType = 'arraybuffer';
            xhr.timeout = SPEED_TIMEOUT;
            xhr.onprogress = function (e) {
                received = e.loaded;
                lastTime = Date.now();
                if (!firstTime) {
                    firstTime = lastTime;
                    firstBytes = e.loaded;
                }
            };
            xhr.onload = function () {
                if (xhr.status >= 200 && xhr.status < 300) {
                    received = xhr.response && xhr.response.byteLength !== undefined ? xhr.response.byteLength : received;
                    finish(true);
                } else {
                    received = 0;
                    finish(false);
                }
            };
            xhr.onerror = xhr.onabort = function () { received = 0; finish(false); };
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

        var generation = netGeneration;
        var deadline = Date.now() + SPEED_DEADLINE;

        function complete(mbps) {
            var result = null;

            if (mbps > 0 && generation === netGeneration) {
                result = { mbps: round1(mbps), time: Date.now() };
                speedStale = false;
                sset('sp_speed_cache', result);
                log('speed', result.mbps, 'Mbps');
            }
            speedBusy = false;
            var queue = speedQueue;
            speedQueue = [];
            each(queue, function (cb) {
                try { if (cb) cb(result); } catch (e) { log('speed callback', e); }
            });
        }

        if (isOffline()) return complete(0);

        var urls = SPEED_URLS.slice(0);
        var own = trim(sget('sp_speed_url', ''));
        if (own) urls.unshift(own);

        function attempt(i) {
            if (i >= urls.length || Date.now() >= deadline) return complete(0);
            var samples = [];

            function next(bytes) {
                download(urls[i], bytes, function (mbps) {
                    if (mbps) samples.push(mbps);
                    else if (!samples.length) {
                        log('speed source failed', urls[i]);
                        return attempt(i + 1);
                    }
                    if (!mbps || samples.length >= SPEED_SAMPLES || Date.now() >= deadline) {
                        return complete(median(samples));
                    }

                    next(clamp(Math.round(median(samples) * 187500), 3000000, 25000000));
                });
            }
            next(5000000);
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
        if (cache && !speedStale && (ttl === 0 || Date.now() - cache.time < ttl * 60000)) {
            return callback(cache.mbps, 'кэш');
        }

        noty('Измеряю скорость…');
        measureSpeed(function (result) {
            if (result) callback(result.mbps, 'замер');
            else if (cache) callback(cache.mbps, 'старый замер');
            else {
                log('speed test failed, using fallback', FALLBACK_MBPS);
                callback(FALLBACK_MBPS, 'по умолчанию');
            }
        });
    }

    function onNetworkChange() {
        netGeneration++;
        speedStale = true;
        searchCache = [];
        log('network changed');
    }

    function watchNetwork() {
        try {
            if (window.addEventListener) {
                window.addEventListener('online', onNetworkChange);
                window.addEventListener('offline', onNetworkChange);
            }
        } catch (e) {}
        try {

            window.webapis.network.addNetworkStateChangeListener(onNetworkChange);
        } catch (e) {}
    }
    function speedText() {
        var ratio = num('sp_bitrate_ratio', 80) / 100;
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

    function lower(s) {
        return String(s || '').toLowerCase().replace(/ё/g, 'е');
    }

    function normalize(s) {
        return trim(lower(s)
            .replace(/&/g, ' and ')
            .replace(/['’`]/g, '')
            .replace(/[^a-z0-9а-яіїєґ\u00e0-\u024f\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7a3]+/g, ' '));
    }

    function word(pattern) {
        return new RegExp('(^|[^a-z0-9а-яіїєґ])(' + pattern + ')(?![a-z0-9а-яіїєґ])');
    }

    function stripTitles(text, titles) {
        var out = lower(text).replace(/&/g, ' and ').replace(/['’`]/g, '');
        var sorted = (titles || []).slice(0).sort(function (a, b) { return b.length - a.length; });
        each(sorted, function (target) {
            if (!target || target.length < 2) return;
            var body = target.split(' ').join('[^a-z0-9а-яіїєґ]+');
            out = out.replace(new RegExp('(^|[^a-z0-9а-яіїєґ])' + body + '(?![a-z0-9а-яіїєґ])', 'g'), '$1 ');
        });
        return out;
    }

    var RE = {
        p2160: /2160[pрi]|3840[xх×]2160/,
        p1080: /1080[pрi]|1920[xх×]10[08]0/,
        p720: /720[pр]|1280[xх×]720/,
        p480: /480[pр]|576[pр]/,
        k4: word('4k|uhd'),
        hevc: word('hevc|[xhн]\\.?265'),
        avc: word('avc|[xhн]\\.?264'),
        av1: word('av1'),
        hdr10: /(^|[^a-z])(dv[ ._-]?)?hdr[ ._-]?10(?!\d)/,
        hdr: /(^|[^a-z])(dv[ ._-]?)?hdr(10)?(\+|plus)?(?![a-z])/,
        dv: word('dv|dv[ ._-]?hdr(10)?|dv[578]|dovi|dolby[ ._-]?vision|dvhe|dvh1'),
        dvBase: /profile[ ._:\-]{0,3}0?[78](?!\d)|профил[ья][ ._:\-]{0,3}0?[78](?!\d)|(^|[^a-z0-9])p[78](\.[0146])?(?![a-z0-9])|(dv|vision)[ ._-]?8(\.[146])?(?![a-z0-9])|(dv|vision)[ ._-]?7(\.6)?(?![a-z0-9.])|dvhe\.0?[78]/,
        dvP5: /profile[ ._:\-]{0,3}0?5(?!\d)|профил[ья][ ._:\-]{0,3}0?5(?!\d)|(^|[^a-z0-9])p5(\.0)?(?![a-z0-9])|(^|[^a-z0-9])dv[ ._-]?5(?![a-z0-9.])|vision[ ._-]?5(?![a-z0-9.])|dvhe\.0?5/,
        hybrid: word('hybrid|гибрид'),
        dts: /(^|[^a-z])(dts|dca)(?![a-z])|dts-?hd/,
        truehd: /true-?hd|(^|[^a-z0-9])mlp(?![a-z0-9])/,
        eac3: /(^|[^a-z])(e-?ac-?3|ddp|dd\+)/,
        ac3: word('ac-?3|dd[ .]?[25]\\.[01]|dolby digital'),
        cam: word('camrip|cam|hdcam|ts|hdts|telesync|tc|hdtc|telecine|screener|dvdscr|scr|экранка|звук с ts'),
        disc: /blu-?ray[ ._-]?disc|bdmv|\.iso|(^|[^a-z])(dvd[59]|iso)([^a-z]|$)/,
        threeD: word('3d|sbs|hsbs|half[ -]?sbs|hou'),
        upscale: word('upscale|up-?scale|ai[ ._-]?upscale|апскейл'),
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
        jaskier: { label: 'Jaskier', re: /jaskier|яскер/ },
        newstudio: { label: 'NewStudio', re: /new ?studio|ньюстудио/ },
        tvshows: { label: 'TVShows', re: /tv ?shows/ },
        lostfilm: { label: 'LostFilm', re: /lost ?film|лостфильм/ },
        kubik: { label: 'Кубик в кубе', re: /кубик ?в ?кубе|kubik/ },
        alexfilm: { label: 'AlexFilm', re: /alex ?film|алексфильм/ },
        baibako: { label: 'BaibaKo', re: /baibako|байбако/ },
        amedia: { label: 'Amedia', re: /amedia|амедиа/ },
        kuraj: { label: 'Кураж-Бамбей', re: /кураж ?бамбей|kuraj/ },
        coldfilm: { label: 'ColdFilm', re: /cold ?film|колдфильм/ },
        goblin: { label: 'Goblin', re: /goblin|гоблин|пучков/ },
        gavrilov: { label: 'Гаврилов', re: /гаврилов|gavrilov/ },
        serbin: { label: 'Сербин', re: /сербин|serbin/ },
        postmodern: { label: 'Postmodern', re: /postmodern|постмодерн/ },
        ledoyen: { label: 'LeDoyen', re: /ledoyen|ледоен/ },
        taktreba: { label: 'TakTreba', re: /tak ?treba|так ?треба/ },
        orig: { label: 'Original', re: /original(?![a-z])|(^|[^a-z])orig(?![a-z])|оригинал/ },
        eng: { label: 'ENG', re: /(^|[^a-z])eng(?![a-z])|english|английск/ },
        rus: { label: 'RUS', re: /(^|[^a-z])rus(?![a-z])|(^|[^а-я])рус(ский|\.|(?![а-я]))/ }
    };
    var VOICE_QUALITY_DUB = /дубляж|дублирован|дубльован|лицензия|itunes|blu-?ray ?dub|(^|[^a-z])dub(bed)?(?![a-z])/;
    var VOICE_QUALITY_MVO = /(^|[^a-zа-яіїєґ])(mvo|пм|многоголос[а-я]*|багатоголос[а-яіїє]*|проф\.? ?многог|rhs|red ?head ?sound|hdrezka|rezka|lost ?film|jaskier|new ?studio|tv ?shows|alex ?film|amedia|baibako|kubik|кубик ?в ?кубе|postmodern|ledoyen|tak ?treba)(?![a-zа-яіїєґ])/;
    var VOICE_QUALITY_DVO = /(^|[^a-zа-яіїєґ])(dvo|пд|двухголос[а-я]*|двоголос[а-яіїє]*)(?![a-zа-яіїєґ])/;
    var VOICE_QUALITY_AVO = /(^|[^a-zа-яіїєґ])(avo|авторск[а-я]*|гаврилов|сербин|живов|володарск|гоблин|goblin)(?![a-zа-яіїєґ])/;
    var VOICE_QUALITY_VO = /(^|[^a-zа-яіїєґ])(vo|одноголос[а-я]*|лм|ло|любительск[а-я]*)(?![a-zа-яіїєґ])/;
    var VOICE_QUALITY_BAD = /звук с ts|ts ?sound|с экрана|чистый звук|line ?audio|cam ?audio/;

    function voiceQualityScore(audioText) {
        var t = lower(audioText || '');
        if (!t) return 0;
        if (VOICE_QUALITY_BAD.test(t)) return -40;
        if (VOICE_QUALITY_DUB.test(t)) return 50;
        if (VOICE_QUALITY_MVO.test(t)) return 35;
        if (VOICE_QUALITY_DVO.test(t)) return 20;
        if (VOICE_QUALITY_AVO.test(t)) return 10;
        if (VOICE_QUALITY_VO.test(t)) return -10;
        return 0;
    }
    var ALIASES = { 'red head sound': 'rhs', 'redheadsound': 'rhs', 'new studio': 'newstudio', 'tv shows': 'tvshows', 'яскер': 'jaskier', 'укр': 'ukr', 'ua': 'ukr', 'дубляж': 'dub', 'дб': 'dub', 'rezka': 'hdrezka', 'original': 'orig', 'рус': 'rus' };

    function voiceList() {
        var raw = String(sget('sp_voice_priority', VOICES_DEFAULT)).split(',');
        var out = [], seen = {};
        each(raw, function (item) {
            var key = lower(trim(item));

            if (!key || key === '-') return;
            key = ALIASES[key] || key;
            if (seen[key]) return;
            seen[key] = true;
            out.push(VOICES[key] ? { key: key, label: VOICES[key].label, re: VOICES[key].re } :
                { key: key, label: trim(item), re: word(key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) });
        });
        return out;
    }

    var SUB_WORD = '(?:subtitles|subs?|субтитры|субт|суб)(?![a-zа-яіїєґ])';
    var SUB_LANG = '(?:russian|ukrainian|english|rus|ukr|eng|multi|ru|ua|en|рус[а-я]*|укр[а-яіїєґ]*|англ[а-я]*|forced|полные|полн|форс[а-я]*)(?![a-zа-яіїєґ])';
    var SUB_RE = new RegExp('(^|[^a-zа-яіїєґ])' + SUB_WORD + '\\.?\\s*[:\\-]?\\s*(\\([^)]*\\)|(?:' + SUB_LANG + '[\\s,\\/+.&]*)+)?', 'g');

    var SUB_REV = /(^|[^a-zа-яіїєґ])(rus|ukr|eng|рус|укр)[ ._]subs?(?![a-zа-яіїєґ])(?!\s*[:(\-]|\s+(?:rus|ukr|eng|рус|укр))/g;
    var TECH_RE = /(^|[^a-zа-яіїєґ0-9])((?:ddp?\+?|e-?ac-?3|ac-?3|aac|dts(?:-?hd)?(?:[ .\-]?ma)?|true-?hd|dca|mlp|lpcm|flac)(?:[ .]?[1257]\.[01])?|[257]\.1|[xhн]\.?26[45]|hevc|avc|av1|hdr10(?:\+|plus)?|hdr|sdr|dvhe(?:\.\d\d){0,2}|dv[578]?|p[578](?:\.\d)?|dovi|hybrid|atmos|web-?dl(?:rip)?|web-?rip|bd-?rip|bd-?remux|remux|hdtv|open ?matte|imax|10-?bit)(?![a-zа-яіїєґ0-9])/g;

    var TYPE_RE = /(^|[^a-zа-яіїєґ])(дубляж|дублирован[а-я]*|дубльован[а-яіїє]*|dub(?:bed)?|mvo|dvo|avo|vo|p2|l2|многоголос[а-я]*|двухголос[а-я]*|одноголос[а-я]*|авторск[а-я]*|багатоголос[а-яіїє]*|двоголос[а-яіїє]*|лицензия|itunes)(?![a-zа-яіїєґ0-9])/;
    var NON_RUS_RE = /(^|[^a-z])(ukr|ukrainian|ua|eng|english|orig|original)(?![a-z])|укр|оригинал/;
    var MULT_RE = /(^|[^0-9.])(\d{1,2})\s*[xх×]\s*(?=[a-zа-яіїєґ])/;

    function stripSubs(s, onSub) {
        return s.replace(SUB_REV, function (_, pre) {
            if (onSub) onSub(1);
            return pre + ' ';
        }).replace(SUB_RE, function (_, pre, body) {
            if (onSub && body) {
                var found = body.match(new RegExp(SUB_LANG, 'g'));
                onSub(found ? found.length : 0);
            }
            return pre + ' ';
        });
    }

    function countAudioAndSubs(rawText) {
        var subCount = 0;
        var rest = stripSubs(lower(rawText), function (n) { subCount += n; });

        rest = rest
            .replace(/(^|[^0-9a-z])(2160|1080|720|480|576)[pрi](?![a-z0-9])/g, '$1 ')
            .replace(/(^|[^0-9])\d{3,4}[xх×]\d{3,4}(?!\d)/g, '$1 ')
            .replace(TECH_RE, '$1 ');

        var parts = [];
        var cur = '';
        var depth = 0;
        for (var i = 0; i < rest.length; i++) {
            var ch = rest.charAt(i);
            if (ch === '(') depth++;
            else if (ch === ')' && depth > 0) depth--;
            if (depth === 0 && (ch === '|' || ch === ',' || ch === '/' || ch === '+' || ch === ';')) {
                if (trim(cur)) parts.push(trim(cur));
                cur = '';
            } else {
                cur += ch;
            }
        }
        if (trim(cur)) parts.push(trim(cur));

        var rusTrackFound = false;
        var count = 0;
        var rusPending = 0;
        var grouped = parts.length >= 2;

        each(parts, function (p) {
            var parenMatch = p.match(/\(([^)]*)\)/);
            var studios = 0;
            if (parenMatch) {
                each(parenMatch[1].split(/[,\/+;|]+/), function (item) {
                    var t = trim(item);
                    if (t && !/^(rus|ukr|eng|ru|ua|en|multi|рус|укр|англ|forced|полн|itunes|[\d\s.]+(k(bps|bit\/s)?)?)$/.test(t)) studios++;
                });
            }
            var bare = trim(p.replace(/\([^)]*\)/g, ' ').replace(/\[|\]/g, ' '));
            var multMatch = bare.match(MULT_RE);
            var mult = multMatch ? parseInt(multMatch[2], 10) : 1;
            if (mult < 1 || mult > 12) mult = 1;
            if (multMatch) bare = trim(bare.replace(MULT_RE, '$1 '));

            if (TYPE_RE.test(bare)) {
                count += Math.max(mult, studios || 1);
                if (!NON_RUS_RE.test(p)) rusTrackFound = true;
            } else if (grouped && /^(d|p|p2|a|l|l2)$/.test(bare)) {
                count += Math.max(mult, studios || 1);
                rusTrackFound = true;
            } else if (/^(ukr|ukrainian|укр|ua|eng|english|английск|orig|original|оригинал)$/.test(bare)) {
                count += mult;
            } else if (/^(rus|ru|рус|русский)$/.test(bare)) {
                rusPending += mult;
            } else if (multMatch && /(ukr|укр|eng|rus|рус|orig)/.test(bare)) {
                count += mult;
                if (/(rus|рус)/.test(bare)) rusTrackFound = true;
            }
        });

        if (!rusTrackFound && rusPending > 0) count += rusPending;
        return { voices: clamp(count || 1, 1, 12), subs: Math.min(20, subCount) };
    }

    function parseRelease(raw, titles) {
        var title = String(raw.Title || raw.title || '');
        var t = lower(title);
        var clean = stripTitles(t, titles);
        var info = raw.info || {};

        var audioSource = clean;
        if (info.voices && typeof info.voices.join === 'function' && info.voices.length) {
            audioSource += ' | ' + lower(info.voices.join(' | '));
        }
        if (/toloka|толока|mazepa/.test(lower(raw.Tracker))) audioSource += ' | ukr';

        var counts = countAudioAndSubs(audioSource);

        var res = 0;
        if (RE.p2160.test(t)) res = 2160;
        else if (RE.p1080.test(t)) res = 1080;
        else if (RE.p720.test(t)) res = 720;
        else if (RE.p480.test(t)) res = 480;
        else if (RE.k4.test(clean)) res = 2160;
        else if (info.quality >= 480) res = parseInt(info.quality, 10);

        var release = '';
        if (RE.remux.test(t)) release = 'Remux';
        else if (RE.webrip.test(t)) release = 'WEBRip';
        else if (RE.webdl.test(t)) release = 'WEB-DL';
        else if (RE.bdrip.test(t)) release = 'BDRip';
        else if (RE.hdtv.test(t)) release = 'HDTV';
        else if (RE.dvdrip.test(t)) release = 'DVDRip';
        else if (RE.hdrip.test(t)) release = 'HDRip';

        var dv = RE.dv.test(clean);
        var hdr10 = RE.hdr10.test(clean);
        var titleHdr = hdr10 || RE.hdr.test(clean);
        var explicitBase = RE.dvBase.test(clean);
        var p5 = RE.dvP5.test(clean) && (dv || /profile|профил/.test(clean));

        var base = explicitBase || (!p5 && (RE.hybrid.test(clean) || release === 'Remux' || release === 'BDRip'));

        return {
            res: res,
            hevc: RE.hevc.test(t),
            avc: RE.avc.test(t),
            av1: RE.av1.test(t),
            dv: dv || p5,
            hdr10: hdr10,
            hdr: titleHdr || info.videotype === 'hdr',
            dvBase: dv && base,
            dvP5: p5 && !hdr10 && !explicitBase,

            dvConflict: p5 && hdr10 && !explicitBase,

            dvOnly: dv && !titleHdr && !base,
            upscale: RE.upscale.test(clean),
            dts: RE.dts.test(clean),
            truehd: RE.truehd.test(clean),
            eac3: RE.eac3.test(clean),
            ac3: RE.ac3.test(clean),
            cam: RE.cam.test(clean),
            disc: RE.disc.test(clean),
            threeD: RE.threeD.test(clean),
            release: release,
            audioText: stripSubs(audioSource),
            audioCount: counts.voices,
            subCount: counts.subs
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
        var t = lower(title), m, re, found = [];
        if (/все сезоны|всі сезони|complete series|полный сериал/.test(t)) return 'all';

        function add(a, b) {
            each(range(a, b), function (n) {
                if (n > 0 && found.indexOf(n) === -1) found.push(n);
            });
        }

        function addList(list) {
            each(list.split(/[,+]/), function (chunk) {
                var pair = chunk.split('-');
                if (trim(pair[0])) add(trim(pair[0]), trim(pair[1] || ''));
            });
        }

        re = /(^|[^a-z0-9])s(\d{1,2})(\s*-\s*s?(\d{1,2})(?![0-9a-z]))?(?=e\d|[^0-9a-z]|$)/g;
        while ((m = re.exec(t))) add(m[2], m[4]);
        if (found.length) return found;

        m = t.match(/(^|[^0-9.])(\d{1,2})\s*сезонов/);
        if (m) return range(1, m[2]);

        re = /(^|[^0-9.])((?:\d{1,2}\s*[,\-+]\s*)*\d{1,2})\s*(?:-?(?:й|и|ый|ий)\s+)?сезон(?!ов)/g;
        while ((m = re.exec(t))) addList(m[2]);
        if (found.length) return found;

        re = /(?:сезоны|сезони|сезон|seasons|season)\s*:?\s*((?:\d{1,2}(?!\d)\s*[,\-+]\s*)*\d{1,2}(?!\d))(?!\s*(?:сери|серій|эпиз|episod|из\s))/g;
        while ((m = re.exec(t))) addList(m[1]);
        if (found.length) return found;

        if (info && info.seasons && info.seasons.length) return info.seasons.slice(0);
        return [];
    }

    function countEpisodes(title, ctx, seasons) {
        var t = lower(title)
            .replace(/(s\d{1,2}\s*e\d{1,3}\s*-\s*)s\d{1,2}\s*(?=e\d)/g, '$1')
            .replace(/(сезон[а-яіїє]*|seasons?)\s*:?\s*\d{1,2}(\s*-\s*\d{1,2})?\s*(из|of|з)\s*\d+/g, ' ');
        var m, a, b;

        m = t.match(/(^|[^\d])(\d{1,3})\s*-\s*(\d{1,3})\s*(?:серии|серий|серія|серії|эпизод[а-я]*)?\s*(?:из|of|з)\s*\d+/) ||
            t.match(/(s\d{1,2}\s*e)(\d{1,3})\s*-\s*e?(\d{1,3})/) ||
            t.match(/(серии|серія|серії|серия|episodes?)\s*:?\s*(\d{1,3})\s*-\s*(\d{1,3})/);
        if (m) {
            a = parseInt(m[2], 10);
            b = parseInt(m[3], 10);
            if (b >= a) return b - a + 1;
        }
        if (/s\d{1,2}\s*e\d{1,3}/.test(t)) return 1;
        m = t.match(/[\[(]\s*(\d{1,3})\s*(?:из|of|з)\s*\d+/) ||
            t.match(/(?:^|[^\d\-])(\d{1,3})\s*(?:серии|серий|серії)(?![а-я])/);
        if (m) return Math.max(1, parseInt(m[1], 10));

        var list = seasons === 'all' ? [] : seasons;
        if (seasons === 'all') {
            for (var n in ctx.episodes) if (ctx.episodes.hasOwnProperty(n) && +n > 0) list.push(+n);
        }
        if (!list.length) list = [ctx.season];
        var total = 0;
        each(list, function (s) {

            total += (ctx.aired && ctx.aired.season === s && ctx.aired.count) ||
                ctx.episodes[s] || ctx.episodes[ctx.season] || 10;
        });
        return total || 10;
    }

    var TITLE_TAIL = /^(?:$|(?:(?:19|20)\d\d|s\d{1,2}(?:e\d{1,3})?|сезон[а-яіїє]*|seasons?|все сезоны|complete|2160p|1080[pi]|720p|480p|4k|uhd|hevc|[xh]26[45]|h 26[45]|dv|dovi|dolby|hybrid|hdr|hdr10|sdr|web|webrip|webdl|bd|bdrip|bdremux|blu|bluray|hdtv|hdtvrip|hdrip|dvdrip|remux|extended|imax|remaster|remastered|directors|unrated|theatrical|open matte|repack|proper)(?: |$)|(?:\d{1,2} )+(?:й |и )?сезон)/;

    function matchTitle(raw, ctx) {
        var title = String(raw.Title || raw.title || '');
        var info = raw.info || {};
        var parts = title.split(/[\/|()\[\]]/);

        parts.push(title, info.name || '', info.originalname || '');

        var found = false;
        each(parts, function (part) {
            var p = normalize(part);
            if (!p || found) return;
            each(ctx.titles, function (target) {
                if (p === target) found = true;
                else if (p.indexOf(target + ' ') === 0 && TITLE_TAIL.test(p.slice(target.length + 1))) found = true;
            });
        });
        if (!found) return false;

        var years = (stripTitles(title, ctx.titles).match(/(^|[^0-9])(19|20)\d\d(?![0-9pрi])/g) || []).map(function (y) {
            return parseInt(y.replace(/\D/g, ''), 10);
        });
        if (info.relased > 1900) years.push(parseInt(info.relased, 10));
        if (!ctx.year || !years.length) return true;

        var last = ctx.lastYear ? ctx.lastYear + 1 : 9999;
        for (var i = 0; i < years.length; i++) {
            if (ctx.serial ? years[i] >= ctx.year - 1 && years[i] <= last : Math.abs(years[i] - ctx.year) <= 1) return true;
        }
        return false;
    }

    function dvSupported() {
        if (dvCache !== null) return dvCache;
        dvCache = false;
        try {
            var ua = String((window.navigator && window.navigator.userAgent) || '');
            if (/tizen/i.test(ua)) return dvCache;
            var video = window.document && window.document.createElement && window.document.createElement('video');
            each(DV_CODECS, function (codec) {
                var type = 'video/mp4; codecs="' + codec + '"';
                if (video && video.canPlayType && video.canPlayType(type) === 'probably') dvCache = true;
                if (window.MediaSource && window.MediaSource.isTypeSupported && window.MediaSource.isTypeSupported(type)) dvCache = true;
            });
        } catch (e) {
            log('dv probe', e);
        }
        return dvCache;
    }

    function wasmStereo() {
        try { return String(window.localStorage.getItem('ts_wasm_stereo')) === 'true'; } catch (e) { return false; }
    }

    function sourceMode() {
        var mode = String(sget('sp_source_mode', ''));
        if (mode) return mode;
        return sget('sp_lumio_fallback', 'no_torrents') === 'off' ? 'torrent_only' : 'torrent';
    }

    function readSettings() {
        var stereo = wasmStereo();
        return {
            quality: String(sget('sp_quality', 'auto')),
            voices: voiceList(),
            requireVoice: bool('sp_require_voice', false),
            minSeeds: num('sp_min_seeds', 0),
            ratio: num('sp_bitrate_ratio', 80),
            maxSize: num('sp_max_size_gb', 0),
            priority: String(sget('sp_priority_mode', 'quality')),
            wasmAudio: bool('sp_has_wasm_audio', true) || stereo,
            wasmStereo: stereo,
            merge: bool('sp_merge_parsers', true),
            avoidDts: bool('sp_avoid_dts', true),
            avoidDv: bool('sp_avoid_dv_only', true) && !dvSupported(),
            preferHevc: bool('sp_prefer_hevc', true),
            autoRetry: bool('sp_auto_retry', true),
            startTimeout: num('sp_start_timeout', 20),
            onlineTimeout: num('sp_online_timeout', ONLINE_TIMEOUT_DEFAULT),
            avoidRuHosts: bool('sp_avoid_ru_hosts', true),
            proxyAuto: bool('sp_proxy_auto', false),
            retryStrategy: String(sget('sp_retry_strategy', 'switch_release')),
            checkFilmSpeed: bool('sp_check_film_speed', true),
            speedCheckSec: num('sp_speed_check_sec', SPEED_CHECK_SEC_DEFAULT),
            speedTolerance: num('sp_speed_tolerance', SPEED_TOLERANCE_DEFAULT),
            sourceMode: sourceMode(),
            sourceBonus: num('sp_source_bonus', SOURCE_BONUS_DEFAULT),
            lumioBalancers: String(sget('sp_lumio_balancers', LUMIO_BALANCERS_DEFAULT))
        };
    }

    function audioPenalty(p, cfg) {
        if (!cfg.avoidDts || !(p.dts || p.truehd) || p.ac3 || p.eac3 || cfg.wasmStereo) return 0;
        return cfg.wasmAudio ? -15 : -30;
    }

    function bitrateScore(res, b) {
        if (!b || b <= 0) return 0;
        var opt = RES_BITRATE_OPT[res];
        if (!opt) return 50;
        var lo = opt[0], hi = opt[1];
        if (b < lo) return Math.round(100 * b / lo);
        if (b <= hi) return 100;
        return Math.round(100 - Math.min(40, b - hi));
    }

    function base32ToHex(s) {
        var abc = 'abcdefghijklmnopqrstuvwxyz234567';
        var bits = '', hex = '', i, v;
        for (i = 0; i < s.length; i++) {
            v = abc.indexOf(s.charAt(i));
            if (v < 0) return s;
            bits += ('0000' + v.toString(2)).slice(-5);
        }
        for (i = 0; i + 4 <= bits.length; i += 4) hex += parseInt(bits.substr(i, 4), 2).toString(16);
        return hex;
    }

    function extractHash(raw) {
        var m = String(raw.MagnetUri || '').match(/btih:([a-z0-9]+)/i);
        var hash = String((m ? m[1] : raw.InfoHash || raw.info_hash) || '').toLowerCase();
        return hash.length === 32 ? base32ToHex(hash) : hash;
    }

    function nameKey(raw) {
        return normalize(raw.Title || raw.title) + '|' + Math.round((parseFloat(raw.Size) || 0) / 1048576);
    }

    function releaseId(raw) {
        return extractHash(raw) || nameKey(raw);
    }

    function scoreRelease(raw, ctx, cfg, mbps, badHashes, savedVoice) {
        var title = String(raw.Title || raw.title || '');
        var p = parseRelease(raw, ctx.titles);
        var seeds = parseInt(raw.Seeders, 10) || 0;
        var peers = parseInt(raw.Peers, 10);
        if (isNaN(peers)) peers = 0;
        var leechers = parseInt(raw.Leechers, 10);
        if (isNaN(leechers)) leechers = peers > seeds ? (peers - seeds) : 0;
        if (leechers < 0) leechers = 0;
        var overloadedSwarm = seeds > 0 && leechers >= 10 && (seeds * 4) < leechers;
        var freeSeeds = (seeds > 0 && leechers > 0)
            ? Math.max(0.5, seeds / (1 + leechers / Math.max(1, seeds * 2)))
            : seeds;
        var size = parseFloat(raw.Size) || 0;
        var gb = size / 1073741824;
        var id = releaseId(raw);
        var isBad = !!(badHashes && badHashes[id]);
        var why = [];

        function reject(code, detail) {
            return { rejected: code, detail: detail, title: title, info: p, seeds: seeds, gb: gb };
        }

        if (!matchTitle(raw, ctx)) return reject('title', 'название или год не совпали');

        var seasons = parseSeasons(stripTitles(title, ctx.titles), raw.info);
        var known = seasons === 'all' || seasons.length > 0;
        var episodes = 1;
        if (ctx.serial) {
            if (known && seasons !== 'all' && seasons.indexOf(ctx.season) === -1) return reject('season', 'другой сезон');
            episodes = countEpisodes(title, ctx, known ? seasons : []);
        } else if (known) return reject('title', 'это сериал, а не фильм');

        if (!(raw.MagnetUri || raw.Link)) return reject('link', 'нет ссылки');
        if (p.cam || p.disc || p.threeD) return reject('type', p.cam ? 'экранка' : p.disc ? 'образ диска' : '3D');
        if (cfg.avoidDv && p.dvP5) return reject('dv5', 'Dolby Vision Profile 5');
        if (cfg.minSeeds > 0 && seeds < cfg.minSeeds) return reject('seeds', 'сиды ' + seeds + ' < ' + cfg.minSeeds);
        if (!ctx.serial && cfg.maxSize > 0 && gb > cfg.maxSize) {
            return reject('size', round1(gb) + ' ГБ > лимита ' + cfg.maxSize + ' ГБ');
        }

        var voice = null, voiceIndex = -1, saved = null;
        each(cfg.voices, function (v, i) {
            if (v.re.test(p.audioText)) {
                if (!voice) {
                    voice = v;
                    voiceIndex = i;
                }
                if (savedVoice && v.key === savedVoice.key) saved = v;
            }
        });

        if (!saved && savedVoice && VOICES[savedVoice.key] && VOICES[savedVoice.key].re.test(p.audioText)) {
            saved = { key: savedVoice.key, label: VOICES[savedVoice.key].label };
        }
        if (cfg.requireVoice && !voice) return reject('voice', 'нет нужной озвучки');

        var C = Math.max(1, mbps * cfg.ratio / 100);
        var bitrate = size > 0 ? size * 8 / episodes / (ctx.minutes * 60) / 1000000 : 0;
        var x = bitrate > 0 ? bitrate / C : 0;

        var T = RES_TIER[p.res] || 1;
        if (cfg.quality !== 'auto' && p.res === parseInt(cfg.quality, 10)) T = 5;

        var minB = RES_MIN_BITRATE[p.res] || 0;
        var d = (x > 1.1 || p.upscale || (bitrate > 0 && minB > 0 && bitrate < minB)) ? 1 : 0;

        var H = 2;
        if (isBad || seeds === 0 || x > 1.2 || (p.res > 0 && p.res < 720)) {
            H = 0;
        } else if (
            seeds <= 2 ||
            overloadedSwarm ||
            !size ||
            (ctx.serial && !known && ctx.seasonCount > 1) ||
            (cfg.avoidDv && (p.dvOnly || p.dvConflict))
        ) {
            H = 1;
        }

        var K = cfg.voices.length || 1;
        var V = voice ? Math.round(200 * (K - voiceIndex) / K) : 0;
        var nTracks = p.audioCount || 1;
        var N = Math.round(60 * Math.min(1, (Math.log(nTracks) / Math.LN2) / 3));
        var U = Math.min(10, 5 * (p.subCount || 0));
        var D = Math.round(80 * Math.min(1, Math.log(1 + freeSeeds) / Math.log(51)));
        var hdrPts = (p.hdr10 || p.hdr) ? 30 : 0;
        var hevcPts = (cfg.preferHevc && p.hevc) ? 20 : 0;
        var srcPts = SOURCE_POINTS[p.release] || 0;
        var B = bitrateScore(p.res, bitrate);
        var O = (p.res === 2160 && (p.release === 'WEB-DL' || p.release === 'BDRip') && bitrate >= 15 && bitrate <= 40) ? 30 : 0;

        var dtsPenalty = audioPenalty(p, cfg);
        var overshootPenalty = x > 1 ? Math.round(-100 * clamp((x - 1) / 0.2, 0, 1)) : 0;
        var savedVoiceBonus = (ctx.serial && saved) ? 120 : 0;

        var vqPts = voiceQualityScore(p.audioText);
        var trustKey = raw.Tracker ? 'tracker:' + lower(trim(raw.Tracker)) : '';
        var trustPts = sourceTrustScore(trustKey);
        var fbPts = userFeedbackScore(trustKey);
        var audioMult = cfg.priority === 'balanced' ? 1.5 : 1;
        var S = Math.round(audioMult * (V + N + U + vqPts)) + D + hdrPts + hevcPts + srcPts + B + O + savedVoiceBonus + trustPts + fbPts + dtsPenalty + overshootPenalty;

        var w = (cfg.priority === 'voice' && voice && d === 0) ? 1 : 0;

        var key = cfg.priority === 'voice'
            ? [H, T - d + w, w, 1 - d, V + savedVoiceBonus, S]
            : [H, T - d, 1 - d, S];

        why.push('H=' + H, 'T-d=' + (T - d) + (d ? ' (d=1)' : ''), 'S=' + S);
        if (isBad) why.push('ранее не ответила');
        if (V) why.push('V=' + V + ' (' + voice.label + ')');
        if (savedVoiceBonus) why.push('сериал-озвучка+120');
        if (nTracks > 1) why.push('N=' + N + ' (' + nTracks + ' дор.)');
        if (U) why.push('U=' + U);
        why.push('D=' + D, 'B=' + B);
        if (overloadedSwarm) why.push('перегружена (' + seeds + ' сид./' + leechers + ' лич.)');
        if (vqPts) why.push('озвучка-тип' + (vqPts > 0 ? '+' : '') + vqPts);
        if (trustPts) why.push('репутация' + (trustPts > 0 ? '+' : '') + trustPts);
        if (fbPts) why.push('отзыв' + (fbPts > 0 ? '+' : '') + fbPts);
        if (hdrPts) why.push('HDR+30');
        if (hevcPts) why.push('HEVC+20');
        if (srcPts) why.push(p.release + '+' + srcPts);
        if (O) why.push('Mono+30');
        if (dtsPenalty) why.push('DTS' + dtsPenalty);
        if (overshootPenalty) why.push('P=' + overshootPenalty + ' (x=' + round1(x) + ')');

        var remember = saved || voice;
        return {
            raw: raw,
            id: id,
            hash: extractHash(raw),
            bad: isBad,
            title: title,
            H: H,
            T: T,
            d: d,
            w: w,
            S: S,
            key: key,
            why: why,
            info: p,
            seeds: seeds,
            gb: gb,
            bitrate: bitrate,
            x: x,
            episodes: episodes,
            voice: saved ? saved.label : voice ? voice.label : '',
            voiceKey: remember ? remember.key : '',
            voiceLabel: remember ? remember.label : '',
            matchedSavedVoice: !!saved
        };
    }

    function compareCandidates(a, b) {
        if (a.H === 0 && b.H === 0 && !a.source && !b.source) {
            if (a.bad !== b.bad) return a.bad ? 1 : -1;
            var aHas = a.seeds > 0 ? 1 : 0;
            var bHas = b.seeds > 0 ? 1 : 0;
            if (aHas !== bHas) return bHas - aHas;
            var aLowOnly = a.info && a.info.res > 0 && a.info.res < 720 && a.x <= 1.2;
            var bLowOnly = b.info && b.info.res > 0 && b.info.res < 720 && b.x <= 1.2;
            if (aLowOnly && bLowOnly) {
                if (a.S !== b.S) return b.S - a.S;
                return b.seeds - a.seeds;
            }
            var ab = a.bitrate || 999999;
            var bb = b.bitrate || 999999;
            if (ab !== bb) return ab - bb;
            return b.seeds - a.seeds;
        }
        var len = Math.max(a.key.length, b.key.length);
        for (var i = 0; i < len; i++) {
            var av = a.key[i] || 0;
            var bv = b.key[i] || 0;
            if (av !== bv) return bv - av;
        }

        if (a.source && b.source && a.episode !== b.episode) return a.episode - b.episode;
        return b.seeds - a.seeds;
    }

    function mergeRaw(a, b) {
        var aBetter = (parseInt(a.Seeders, 10) || 0) >= (parseInt(b.Seeders, 10) || 0);
        var win = aBetter ? a : b, other = aBetter ? b : a;
        var out = {}, k;
        for (k in win) if (win.hasOwnProperty(k)) out[k] = win[k];
        each(['MagnetUri', 'Link', 'InfoHash', 'Size', 'info', 'Tracker'], function (f) {
            if (!out[f] && other[f]) out[f] = other[f];
        });
        return out;
    }

    function dedupe(results) {
        var out = [], hashes = [], byHash = {}, byName = {};
        each(results, function (raw) {
            if (!raw || typeof raw !== 'object') return;
            var hash = extractHash(raw);
            var name = parseFloat(raw.Size) > 0 && (raw.Title || raw.title) ? '#' + nameKey(raw) : '';
            var i = hash ? byHash['#' + hash] : undefined;
            if (i === undefined && name && byName[name] !== undefined && (!hash || !hashes[byName[name]])) {
                i = byName[name];
            }
            if (i === undefined) {
                i = out.length;
                out.push(raw);
                hashes.push(hash);
            } else {
                out[i] = mergeRaw(out[i], raw);
                if (hash) hashes[i] = hash;
            }
            if (hash) byHash['#' + hash] = i;
            if (name) byName[name] = i;
        });
        return out;
    }

    function rank(results, ctx, cfg, mbps) {
        var unique = dedupe(results);
        var list = [], rejected = [];
        var badHashes = getBadHashes();
        var savedVoice = ctx.serial ? getSavedSeriesVoice(ctx.movie && ctx.movie.id) : null;

        each(unique, function (raw) {
            var c;
            try {
                c = scoreRelease(raw, ctx, cfg, mbps, badHashes, savedVoice);
            } catch (e) {

                log('bad item', e);
                return;
            }
            if (c.rejected) rejected.push(c);
            else list.push(c);
        });

        list.sort(compareCandidates);
        var relaxed = (list.length && list[0].H === 0) ? 1 : 0;
        return { list: list, relaxed: relaxed, rejected: rejected };
    }

    function fixUrl(url) {
        url = trim(url).replace(/\/+$/, '');
        if (!url) return '';
        if (!/^https?:\/\//i.test(url)) {
            var local = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(url);
            url = (local ? 'http://' : 'https://') + url;
        }
        return url;
    }

    function parserPreset() {
        var preset = String(sget('sp_parser_preset', ''));
        if (preset) return preset;

        var own = trim(sget('sp_parsers', ''));
        return own && own !== PARSERS_DEFAULT ? 'custom' : 'all';
    }

    function presetString() {
        var preset = parserPreset();
        if (preset === 'ua') return PARSERS_UA;
        if (preset === 'main') return PARSERS_MAIN;
        if (preset === 'custom') return String(sget('sp_parsers', PARSERS_DEFAULT));
        return PARSERS_UA + ', ' + PARSERS_MAIN;
    }

    function hostOf(url) {
        return url.replace(/^https?:\/\//i, '').toLowerCase();
    }

    function isLocal(url) {
        return /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(hostOf(url));
    }

    function healthEntry(health, parser) {
        var h = health[hostOf(parser.url)];
        if (!h) return null;
        return Date.now() - h.time > (h.ok ? HEALTH_OK_TTL : HEALTH_DEAD_TTL) ? null : h;
    }

    function saveHealth(url, ok, proto, ms) {
        var map = loadJsonMap('sp_parser_health');
        var old = map[hostOf(url)];
        map[hostOf(url)] = { ok: ok ? 1 : 0, proto: proto || (old && old.proto) || '', ms: ms || 0, time: Date.now() };
        sset('sp_parser_health', pruneMap(map, 0, 60));
    }

    function applyProxy(target, template) {
        template = trim(template || '');
        if (!template || !target) return target;
        if (template.indexOf('{enc}') !== -1) return template.replace('{enc}', encodeURIComponent(target));
        if (template.indexOf('{url}') !== -1) return template.replace('{url}', function () { return target; });
        return template + target;
    }

    function proxyList() {
        var raw = trim(sget('sp_proxy_list', ''));
        if (!raw) raw = trim(sget('sp_bridge_url', BRIDGE_DEFAULT));
        var out = [], seen = {};
        each(String(raw || '').split(','), function (item) {
            var t = trim(item);
            if (t && !seen[t]) {
                seen[t] = true;
                out.push(t);
            }
        });
        return out;
    }

    function currentProxy() {
        var list = proxyList();
        if (!list.length) return '';
        var idx = parseInt(sget('sp_proxy_index', 0), 10) || 0;
        if (idx < 0 || idx >= list.length) idx = 0;
        return list[idx];
    }

    function rotateProxy() {
        var list = proxyList();
        if (!list.length) return '';
        var idx = ((parseInt(sget('sp_proxy_index', 0), 10) || 0) + 1) % list.length;
        sset('sp_proxy_index', idx);
        log('proxy rotated to', idx + 1, '/', list.length, list[idx]);
        return list[idx];
    }

    function bridgeUrl(target) {
        var template = bool('sp_proxy_auto', false) ? currentProxy() : String(sget('sp_bridge_url', BRIDGE_DEFAULT));
        return applyProxy(target, template || BRIDGE_DEFAULT);
    }

    function parserList() {
        var out = [], seen = {};
        var health = loadJsonMap('sp_parser_health');

        function add(url, key, preset) {
            url = fixUrl(url);
            if (!url) return;
            var id = hostOf(url);
            if (seen[id]) return;
            seen[id] = true;
            if (!key && /jacred\.stream/i.test(url)) key = 'pp';
            var parser = { url: url, key: trim(key), preset: !!preset, bridge: false };
            var h = healthEntry(health, parser);
            if (h && h.ok && !isLocal(url)) {
                if (h.proto === 'http' || h.proto === 'https') parser.url = h.proto + '://' + url.replace(/^https?:\/\//i, '');

                if (h.proto === 'bridge' && preset && bool('sp_parser_bridge', false)) parser.bridge = true;
            }
            out.push(parser);
        }

        var two = sget('parser_use_link', 'one') === 'two';
        var own = sget(two ? 'jackett_url_two' : 'jackett_url', '');
        add(own, sget(two ? 'jackett_key_two' : 'jackett_key', ''));
        add(sget('parser_torrent_url', ''), '');

        var preset = parserPreset() !== 'custom';
        each(presetString().split(','), function (item) {
            var pair = item.split('|');
            add(pair[0], pair[1], preset);
        });
        return out;
    }

    function orderByHealth(parsers) {
        var health = loadJsonMap('sp_parser_health');
        var groups = [[], [], []];
        each(parsers, function (p) {
            var h = healthEntry(health, p);
            groups[!p.preset || (h && h.ok) ? 0 : h ? 2 : 1].push(p);
        });
        return groups[0].concat(groups[1], groups[2]);
    }

    function probe(url, done) {
        var xhr, guard, finished = false;
        function finish(ok) {
            if (finished) return;
            finished = true;
            clearTimeout(guard);
            done(ok);
        }
        try {
            xhr = new window.XMLHttpRequest();
            xhr.open('GET', url, true);
            xhr.timeout = HEALTH_TIMEOUT;
            xhr.onload = function () {
                var json = null;

                if (xhr.status >= 200 && xhr.status < 300) {
                    try { json = JSON.parse(xhr.responseText); } catch (e) {}
                }
                finish(!!json && typeof json === 'object');
            };
            xhr.onerror = xhr.onabort = xhr.ontimeout = function () { finish(false); };
            guard = setTimeout(function () {
                finish(false);
                try { xhr.abort(); } catch (e) {}
            }, HEALTH_TIMEOUT + 500);
            xhr.send();
        } catch (e) {
            finish(false);
        }
    }

    function checkParser(parser, done) {
        var rest = parser.url.replace(/^https?:\/\//i, '');
        var first = /^https:/i.test(parser.url) ? 'https' : 'http';
        var tries = [first];
        if (!isLocal(parser.url) && (parser.preset || !parser.key)) tries.push(first === 'https' ? 'http' : 'https');
        if (parser.preset && bool('sp_parser_bridge', false)) tries.push('bridge');
        var path = '/api/v2.0/indexers/status:healthy/results?apikey=' + encodeURIComponent(parser.key);

        function attempt(i) {
            if (i >= tries.length) {
                if (!isOffline()) saveHealth(parser.url, false, '', 0);
                return done(false);
            }
            var proto = tries[i];
            var url = proto === 'bridge' ? bridgeUrl('https://' + rest + path) : proto + '://' + rest + path;
            var start = Date.now();
            probe(url, function (ok) {
                if (!ok) return attempt(i + 1);
                saveHealth(parser.url, true, proto, Date.now() - start);
                done(true);
            });
        }
        attempt(0);
    }

    function checkHealth(done) {
        var parsers = parserList();
        var next = 0, left = parsers.length, alive = 0;
        if (!left) return done && done(0, 0);

        function run() {
            if (next >= parsers.length) return;
            checkParser(parsers[next++], function (ok) {
                if (ok) alive++;
                if (--left === 0) {
                    sset('sp_parser_checked', Date.now());
                    if (done) done(alive, parsers.length);
                } else run();
            });
        }

        for (var i = 0; i < 4; i++) run();
    }

    function getJSON(url, done) {
        var xhr;
        var finished = false;
        var guard;

        function finish(data) {
            if (finished) return;
            finished = true;
            clearTimeout(guard);
            done(data);
        }

        try {
            xhr = new window.XMLHttpRequest();
            xhr.open('GET', url, true);
            xhr.timeout = PARSER_TIMEOUT;
            xhr.onload = function () {
                var json = null;
                if (xhr.status >= 200 && xhr.status < 300) {
                    try { json = JSON.parse(xhr.responseText); } catch (e) {}
                }
                finish(json);
            };
            xhr.onerror = xhr.onabort = xhr.ontimeout = function () { finish(null); };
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
        var target = parser.url + '/api/v2.0/indexers/all/results?' + q.join('&');
        return parser.bridge ? bridgeUrl(target) : target;
    }

    function fetchParser(parser, ctx, queries, done) {
        var left = queries.length;
        var found = [];
        var alive = false;

        if (!left) return done(null);
        each(queries, function (query) {
            getJSON(searchUrl(parser, ctx, query), function (json) {
                if (json && Object.prototype.toString.call(json.Results) === '[object Array]') {
                    alive = true;
                    found = found.concat(json.Results);
                    log(parser.url, '"' + query + '"', json.Results.length, 'found');
                } else log('parser failed', parser.url, query);
                if (--left === 0) {
                    if (!isOffline()) saveHealth(parser.url, alive, parser.bridge ? 'bridge' : /^https:/i.test(parser.url) ? 'https' : 'http', 0);
                    done(alive ? found : null);
                }
            });
        });
    }

    function search(ctx, cfg, mbps, done) {
        var parsers = parserList();
        var merge = cfg.merge && (cfg.quality === 'auto' || cfg.quality === '2160p');
        var need = Math.min(merge ? 2 : 1, parsers.length);
        var ordered = orderByHealth(parsers);
        var offset = 0;
        var cacheKey = searchCacheKey(ctx, need, parsers);
        var cached = getSearchCache(cacheKey);
        if (cached) {
            log('search cache hit', cacheKey, cached.results.length, 'items');
            return done(rank(cached.results, ctx, cfg, mbps), cached.alive);
        }

        var queries = [];
        var all = [];
        var alive = 0;
        var finished = false, graceOver = false, grace = null;

        each([ctx.movie.original_title || ctx.movie.original_name, ctx.movie.title || ctx.movie.name], function (q) {
            if (q && queries.indexOf(q) === -1) queries.push(q);
        });

        function finish(ranked) {
            if (finished) return;
            finished = true;
            clearTimeout(grace);
            ranked = ranked || rank(all, ctx, cfg, mbps);
            if (all.length) setSearchCache(cacheKey, all, alive > 0);
            log('total', all.length, 'from', alive, 'mirrors,', ranked.list.length, 'fit');
            done(ranked, alive > 0);
        }

        function enough() {
            if (finished || !graceOver) return;
            var ranked = rank(all, ctx, cfg, mbps);
            if (ranked.list.length) finish(ranked);
        }

        if (!parsers.length || !queries.length) return finish();

        function wave() {
            var group = ordered.slice(offset, offset + PARSER_FANOUT);
            var answered = 0;
            offset += group.length;

            each(group, function (parser) {
                fetchParser(parser, ctx, queries, function (results) {
                    if (finished) return;
                    answered++;
                    if (results) {
                        alive++;
                        all = all.concat(results);
                    }
                    if (answered === group.length) {
                        var curRanked = all.length ? rank(all, ctx, cfg, mbps) : { list: [] };
                        if ((!alive || !curRanked.list.length) && offset < ordered.length) return wave();
                        return finish(curRanked.list.length ? curRanked : null);
                    }
                    if (alive < need) return;
                    if (!merge) {
                        graceOver = true;
                        enough();
                    } else if (graceOver) {
                        enough();
                    } else if (!grace) {
                        grace = setTimeout(function () {
                            graceOver = true;
                            enough();
                        }, MIRROR_GRACE);
                    }
                });
            });
        }
        wave();
    }

    function lumioAuth() {
        var host = fixUrl(sget('sp_lumio_host', LUMIO_DEFAULT_HOST)) || LUMIO_DEFAULT_HOST;
        var headers = {};
        var deviceId = String(sget('lumio_vip_device_id', '') || '');
        var token = String(sget('lumio_vip_device_token', '') || '');
        var aesKey = String(sget('kit_aesgcmkey', '') || '');
        var route = loadJsonMap('lumio_vip_route_v1');

        if (deviceId) headers['X-Lumio-Device'] = deviceId;
        if (token) headers['X-Lumio-Token'] = token;
        if (aesKey) headers['X-Kit-AesGcm'] = aesKey;

        if (route && route.vip === true && route.routing_enabled === true &&
            route.media_lease && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(String(route.media_lease))) {
            var until = parseFloat(route.media_lease_until) || 0;
            var untilMs = until > 0 ? (until < 1e12 ? until * 1000 : until) : 0;
            if (!untilMs || untilMs > Date.now()) {
                host = LUMIO_VIP_HOST;
            }
        }
        return { host: host, headers: headers };
    }

    function lumioParams(ctx) {
        var m = ctx.movie || {};
        var q = [
            'id=' + encodeURIComponent(m.id || ''),
            'title=' + encodeURIComponent(m.title || m.name || ''),
            'original_title=' + encodeURIComponent(m.original_title || m.original_name || ''),
            'serial=' + (ctx.serial ? 1 : 0),
            'year=' + encodeURIComponent(ctx.year ? String(ctx.year) : '0000'),
            'source=' + encodeURIComponent(m.source || 'tmdb'),
            'rjson=true'
        ];
        if (m.original_language) q.push('original_language=' + encodeURIComponent(m.original_language));
        if (m.imdb_id) q.push('imdb_id=' + encodeURIComponent(m.imdb_id));
        if (m.kinopoisk_id) q.push('kinopoisk_id=' + encodeURIComponent(m.kinopoisk_id));
        if (m.tmdb_id) q.push('tmdb_id=' + encodeURIComponent(m.tmdb_id));
        return q.join('&');
    }

    function stripRjson(url) {
        return String(url || '').replace(/([?&])rjson=true(&|$)/i, function (_, p1, p2) {
            return p2 === '&' ? p1 : '';
        }).replace(/[?&]$/, '');
    }

    function htmlDecode(s) {
        return String(s || '').replace(/&(#x[0-9a-f]+|#\d+|quot|apos|lt|gt|amp);/gi, function (all, e) {
            var k = e.toLowerCase();
            if (k === 'quot') return '"';
            if (k === 'apos') return "'";
            if (k === 'lt') return '<';
            if (k === 'gt') return '>';
            if (k === 'amp') return '&';
            return String.fromCharCode(k.charAt(1) === 'x' ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10));
        });
    }

    /* Lampac-серверы могут отдавать список не JSON, а HTML с атрибутами data-json */
    function lumioParseHtml(html) {
        var tagRe = /<[a-z][a-z0-9]*\b(?:[^<>"']|"[^"]*"|'[^']*')*>/gi;
        var dataRe = /\sdata-json\s*=\s*(?:"([^"]*)"|'([^']*)')/i;
        var found = [], out = [], m, data;

        while ((m = tagRe.exec(html))) {
            data = m[0].match(dataRe);
            if (data) found.push({ tag: m[0], raw: data[1] || data[2] || '', start: m.index, end: tagRe.lastIndex });
        }

        each(found, function (f, i) {
            var item;
            try { item = JSON.parse(htmlDecode(f.raw)); } catch (e) { return; }
            if (!item || typeof item !== 'object') return;

            var attrs = f.tag.replace(dataRe, '');
            var s = attrs.match(/\ss\s*=\s*["']?(\d+)/i);
            var e = attrs.match(/\se\s*=\s*["']?(\d+)/i);
            if (s && !item.season) item.season = parseInt(s[1], 10);
            if (e && !item.episode) item.episode = parseInt(e[1], 10);

            var chunk = html.slice(f.end, i + 1 < found.length ? found[i + 1].start : html.length);
            var shown = chunk.match(/videos__(?:item|season)[-_]title[^>]*>([^<]+)</i) || chunk.match(/^\s*([^<\s][^<]*)</);
            var name = shown ? trim(htmlDecode(shown[1])) : '';
            if (name) {
                if (!item.title) item.title = name;
                else if (!item.name && name !== item.title) item.name = name;
            }
            out.push(item);
        });

        if (out.length) return { data: out };
        /* разметка списка есть, а элементов нет — это честное «ничего не найдено» */
        return /videos__/.test(html) ? { data: [] } : null;
    }

    function lumioParseBody(text) {
        try { return JSON.parse(text); } catch (e) {}
        return lumioParseHtml(String(text));
    }

    function lumioBodyHint(text) {
        var s = String(text || '');
        var title = s.match(/<title[^>]*>([^<]{1,60})/i);
        if (title) return 'страница «' + trim(title[1]) + '»';
        return trim(s.replace(/\s+/g, ' ')).slice(0, 80) || 'пустой ответ';
    }

    function lumioGetJSON(url, auth, done, isRetry) {
        var xhr;
        var finished = false;
        var guard;
        var hasHeaders = false;

        var hint = '';

        function retryOrDone(status) {
            if (!isRetry && (hasHeaders || /rjson=true/i.test(url)) && (status === 0 || status >= 400)) {
                return lumioGetJSON(stripRjson(url), null, done, true);
            }
            done(null, status || 0, hint);
        }

        function finish(data, status) {
            if (finished) return;
            finished = true;
            clearTimeout(guard);
            if (data) return done(data, status || 200);
            retryOrDone(status || 0);
        }

        try {
            xhr = new window.XMLHttpRequest();
            xhr.open('GET', url, true);
            xhr.timeout = LUMIO_TIMEOUT;
            var sameLumioHost = !isRetry && auth && auth.host && !!originOf(url) && originOf(url) === originOf(auth.host);
            if (sameLumioHost && xhr.setRequestHeader && auth.headers) {
                for (var h in auth.headers) {
                    if (auth.headers.hasOwnProperty(h) && auth.headers[h]) {
                        hasHeaders = true;
                        try { xhr.setRequestHeader(h, auth.headers[h]); } catch (e) {}
                    }
                }
            }
            xhr.onload = function () {
                var json = null;
                if (xhr.status >= 200 && xhr.status < 300) {
                    if (xhr.responseText) json = lumioParseBody(xhr.responseText);
                    if (!json) hint = lumioBodyHint(xhr.responseText);
                }
                finish(json, xhr.status);
            };
            xhr.onerror = xhr.onabort = xhr.ontimeout = function () { finish(null, 0); };
            guard = setTimeout(function () {
                finish(null, 0);
                try { xhr.abort(); } catch (e) {}
            }, LUMIO_TIMEOUT + 500);
            xhr.send();
        } catch (e) {
            finish(null, 0);
        }
    }

    function lumioArray(json) {
        if (!json) return [];
        if (Object.prototype.toString.call(json) === '[object Array]') return json;
        if (Object.prototype.toString.call(json.data) === '[object Array]') return json.data;
        if (Object.prototype.toString.call(json.items) === '[object Array]') return json.items;
        if (Object.prototype.toString.call(json.results) === '[object Array]') return json.results;
        if (Object.prototype.toString.call(json.data && json.data.results) === '[object Array]') return json.data.results;
        if (Object.prototype.toString.call(json.data && json.data.items) === '[object Array]') return json.data.items;
        if (Object.prototype.toString.call(json.data && json.data.list) === '[object Array]') return json.data.list;
        if (Object.prototype.toString.call(json.list) === '[object Array]') return json.list;
        if (typeof json.url === 'string' || (json.quality && typeof json.quality === 'object')) return [json];
        return [];
    }

    function lumioBestResFromQuality(qualityObj) {
        var best = 0;
        var map = null;
        if (!qualityObj || typeof qualityObj !== 'object' || Object.prototype.toString.call(qualityObj) === '[object Array]') {
            return { res: 0, map: null, count: 0 };
        }
        var count = 0;
        for (var k in qualityObj) {
            if (!qualityObj.hasOwnProperty(k)) continue;
            var u = qualityObj[k];
            if (typeof u !== 'string' || !/^https?:\/\//i.test(trim(u))) continue;
            if (!map) map = {};
            map[k] = trim(u);
            count++;
            var m = String(k).match(/(\d{3,4})/);
            if (m) {
                var r = parseInt(m[1], 10);
                if (r >= 2160) best = Math.max(best, 2160);
                else if (r >= 1080) best = Math.max(best, 1080);
                else if (r >= 720) best = Math.max(best, 720);
                else if (r >= 480) best = Math.max(best, 480);
            }
        }
        return { res: best, map: map, count: count };
    }

    function lumioUrlFromItem(item) {
        if (!item || typeof item !== 'object') return '';
        var candidates = [item.url, item.file, item.stream];
        for (var i = 0; i < candidates.length; i++) {
            var v = trim(candidates[i] || '');
            if (/^https?:\/\//i.test(v)) return v;
        }
        return '';
    }

    function lumioFixUrl(url, host) {
        url = trim(url || '');
        if (!url) return '';
        if (/^http:\/\/(127\.0\.0\.1|localhost):9118/i.test(url)) {
            return url.replace(/^http:\/\/(127\.0\.0\.1|localhost):9118/i, host.replace(/\/api$/i, ''));
        }
        if (url.charAt(0) === '/') return host.replace(/\/api$/i, '') + url;
        return url;
    }

    function lumioFilterQualityMap(qMap, maxAllowedRes) {
        if (!qMap || !maxAllowedRes) return qMap;
        var out = {}, count = 0;
        for (var k in qMap) {
            if (!qMap.hasOwnProperty(k)) continue;
            var m = String(k).match(/(\d{3,4})/);
            var r = m ? parseInt(m[1], 10) : 0;
            if (!r || r <= maxAllowedRes) {
                out[k] = qMap[k];
                count++;
            }
        }
        return count > 0 ? out : qMap;
    }

    function scoreLumioStream(entry, ctx, cfg, mbps, savedVoice, badHosts) {
        var item = entry.item || {};
        var balancer = lower(entry.balancer || '');
        var qInfo = lumioBestResFromQuality(item.quality);
        var url = lumioFixUrl(lumioUrlFromItem(item), entry.host || LUMIO_DEFAULT_HOST);

        if (!url && qInfo.map) {
            var order = ['2160p', '1080p', '720p', '480p'];
            for (var qi = 0; qi < order.length; qi++) {
                if (qInfo.map[order[qi]]) { url = qInfo.map[order[qi]]; break; }
            }
            if (!url) {
                for (var qk in qInfo.map) {
                    if (qInfo.map.hasOwnProperty(qk)) { url = qInfo.map[qk]; break; }
                }
            }
        }
        if (!url || !/^https?:\/\//i.test(url)) return { rejected: 'url', detail: 'нет ссылки на поток' };

        var titleParts = [
            entry.voiceHint || '',
            item.title || '',
            item.voice || '',
            item.translate || '',
            item.name || '',
            item.audio_meta || '',
            item.audio_info || '',
            item.audio || '',
            item.audioCodec || item.audio_codec || '',
            (item.quality_labels && item.quality_labels.join ? item.quality_labels.join(' ') : '')
        ];
        var label = trim(titleParts.join(' | '));
        var p = parseRelease({ Title: label, info: { quality: qInfo.res || 0 } }, ctx.titles);

        if (qInfo.res > p.res) p.res = qInfo.res;
        if (balancer === 'uafilm' && !/ukr|укр/.test(p.audioText)) p.audioText += ' | ukr';

        if (NON_MOVIE_RE.test(stripTitles(label, ctx.titles))) return { rejected: 'non_movie', detail: 'похоже на обзор/трейлер/ролик' };
        var itemDur = parseFloat(item.duration || 0) || 0;
        if (!ctx.serial && ctx.minutes >= 40 && itemDur > 0 && itemDur < ctx.minutes * 60 * 0.45) {
            return { rejected: 'duration', detail: 'слишком короткое видео (' + Math.round(itemDur / 60) + ' мин)' };
        }

        if (p.cam || p.disc || p.threeD) return { rejected: 'type', detail: p.cam ? 'экранка' : 'неподдерживаемый формат' };
        if (cfg.avoidDv && p.dvP5) return { rejected: 'dv5', detail: 'Dolby Vision Profile 5' };

        var voice = null, voiceIndex = -1, saved = null;
        each(cfg.voices, function (v, i) {
            if (v.re.test(p.audioText)) {
                if (!voice) {
                    voice = v;
                    voiceIndex = i;
                }
                if (savedVoice && v.key === savedVoice.key) saved = v;
            }
        });
        if (!saved && savedVoice && VOICES[savedVoice.key] && VOICES[savedVoice.key].re.test(p.audioText)) {
            saved = { key: savedVoice.key, label: VOICES[savedVoice.key].label };
        }
        if (cfg.requireVoice && !voice) return { rejected: 'voice', detail: 'нет нужной озвучки' };

        var C = Math.max(1, mbps * cfg.ratio / 100);
        var minReq = LUMIO_MIN_MBPS[p.res] || 0;
        var overCap = (minReq > 0 && C < minReq);

        var chosenRes = p.res;
        var finalQualityMap = qInfo.map;
        if (overCap && qInfo.map) {
            var allowed = C >= 18 ? 2160 : C >= 3.5 ? 1080 : 720;
            finalQualityMap = lumioFilterQualityMap(qInfo.map, allowed);
            var trimmedInfo = lumioBestResFromQuality(finalQualityMap);
            if (trimmedInfo.res > 0 && trimmedInfo.res < chosenRes) {
                chosenRes = trimmedInfo.res;
                overCap = (LUMIO_MIN_MBPS[chosenRes] || 0) > C;
                if (finalQualityMap[chosenRes + 'p']) url = finalQualityMap[chosenRes + 'p'];
            }
        }

        var T = RES_TIER[chosenRes] || 1;
        if (cfg.quality !== 'auto' && chosenRes === parseInt(cfg.quality, 10)) T = 5;

        var d = (p.upscale || overCap) ? 1 : 0;

        var host = streamHost(url);
        var isBadHost = !!(host && badHosts && badHosts[host]);
        var isVkBalancer = balancer === 'vkvideo' || balancer === 'vk';
        var ruHost = isRuHost(host) && !isVkBalancer;

        var H = 2;
        if (isBadHost || (chosenRes > 0 && chosenRes < 720) || (!chosenRes && !/\.m3u8/i.test(url))) {
            H = 0;
        } else if (
            overCap ||
            (cfg.avoidRuHosts && ruHost) ||
            (cfg.avoidDv && (p.dvOnly || p.dvConflict))
        ) {
            H = 1;
        }

        var K = cfg.voices.length || 1;
        var V = voice ? Math.round(200 * (K - voiceIndex) / K) : 0;
        var nTracks = Math.max(p.audioCount || 1, qInfo.count > 1 ? 1 : 1);
        var N = Math.round(60 * Math.min(1, (Math.log(nTracks) / Math.LN2) / 3));
        var U = Math.min(10, 5 * (p.subCount || 0));
        var balPts = LUMIO_BALANCER_POINTS[balancer] || 0;
        var hdrPts = (p.hdr10 || p.hdr) ? 30 : 0;
        var hevcPts = (cfg.preferHevc && p.hevc) ? 20 : 0;
        var B = LUMIO_HLS_BITRATE_SCORE[chosenRes] || 50;
        var O = (qInfo.count >= 2 || /\.m3u8/i.test(url)) ? 30 : 0;
        var dtsPenalty = audioPenalty(p, cfg);
        var savedVoiceBonus = (ctx.serial && saved) ? 120 : 0;
        var audioMult = cfg.priority === 'balanced' ? 1.5 : 1;
        var vqPts = voiceQualityScore(p.audioText);
        var trustPts = balancer ? sourceTrustScore('lumio:' + balancer) : 0;
        var fbPts = (balancer ? userFeedbackScore('lumio:' + balancer) : 0) + (host ? userFeedbackScore('host:' + host) : 0);
        var S = Math.round(audioMult * (V + N + U + vqPts)) + balPts + hdrPts + hevcPts + B + O + savedVoiceBonus + trustPts + fbPts + dtsPenalty;

        var w = (cfg.priority === 'voice' && voice && d === 0) ? 1 : 0;
        var key = cfg.priority === 'voice'
            ? [H, T - d + w, w, 1 - d, V + savedVoiceBonus, S]
            : [H, T - d, 1 - d, S];

        var remember = saved || voice;
        var why = ['Lumio', balancer || '?', 'H=' + H, 'T-d=' + (T - d) + (d ? ' (d=1)' : ''), 'S=' + S];
        if (isBadHost) why.push('хост ранее не ответил');
        if (cfg.avoidRuHosts && ruHost) why.push('RU-хост (резерв)');
        if (V) why.push('V=' + V + ' (' + voice.label + ')');
        if (savedVoiceBonus) why.push('сериал-озвучка+120');
        if (balPts) why.push('bal+' + balPts);
        if (vqPts) why.push('озвучка-тип' + (vqPts > 0 ? '+' : '') + vqPts);
        if (trustPts) why.push('репутация' + (trustPts > 0 ? '+' : '') + trustPts);
        if (fbPts) why.push('отзыв' + (fbPts > 0 ? '+' : '') + fbPts);
        if (O) why.push('HLS/ABR+30');
        if (hdrPts) why.push('HDR+30');
        if (hevcPts) why.push('HEVC+20');
        if (dtsPenalty) why.push('DTS' + dtsPenalty);

        return {
            source: 'lumio',
            balancer: balancer,
            url: url,
            quality: finalQualityMap,
            title: String((ctx.movie && (ctx.movie.title || ctx.movie.name)) || item.title || 'Lumio'),
            rawTitle: label,
            season: entry.season || ctx.season || 1,
            episode: entry.episode || 1,
            H: H,
            T: T,
            d: d,
            w: w,
            S: S,
            key: key,
            why: why,
            id: 'lumio:' + url,
            host: host,
            bad: isBadHost,
            group: [balancer, entry.voiceHint || '', entry.season || 0].join('|'),
            info: {
                audioCount: 1,
                res: chosenRes,
                hevc: p.hevc,
                hdr10: p.hdr10,
                hdr: p.hdr,
                dv: p.dv,
                dvOnly: p.dvOnly
            },
            seeds: 0,
            gb: 0,
            voice: saved ? saved.label : voice ? voice.label : '',
            voiceKey: remember ? remember.key : '',
            voiceLabel: remember ? remember.label : '',
            matchedSavedVoice: !!saved
        };
    }

    function lumioRank(entries, ctx, cfg, mbps) {
        var list = [], rejected = [];
        var savedVoice = ctx.serial ? getSavedSeriesVoice(ctx.movie && ctx.movie.id) : null;
        var badHosts = getBadHosts();
        var seenUrl = {};

        each(entries, function (entry) {
            var c;
            try {
                c = scoreLumioStream(entry, ctx, cfg, mbps, savedVoice, badHosts);
            } catch (e) {
                log('lumio bad item', e);
                return;
            }
            if (c.rejected) {
                rejected.push(c);
                return;
            }
            if (seenUrl[c.url]) return;
            seenUrl[c.url] = true;
            list.push(c);
        });

        list.sort(compareCandidates);
        if (ctx.serial) {
            each(list, function (c) {
                c.playlist = list.filter(function (o) { return o.group === c.group; })
                    .sort(function (a, b) { return a.episode - b.episode; });
            });
        }
        return { list: list, rejected: rejected };
    }

    function lumioBalancers(cfg) {
        var raw = String((cfg && cfg.lumioBalancers) || LUMIO_BALANCERS_DEFAULT).split(',');
        var out = [], seen = {};
        each(raw, function (b) {
            var name = lower(trim(b));
            if (name && !seen[name]) {
                seen[name] = true;
                out.push(name);
            }
        });
        return out.slice(0, 10);
    }

    function lumioSeasonMatch(title, wantSeason) {
        var s = parseSeasons(title, {});
        if (!s || s === 'all' || !s.length) return true;
        return s.indexOf(wantSeason) !== -1;
    }

    function lumioExtract(json, balancer, host, voiceHint, ctx, depth, out, pendingCalls, parent) {
        var items = lumioArray(json);
        each(items, function (item) {
            if (!item || typeof item !== 'object') return;
            var method = lower(item.method || '');
            var itemTitle = trim(item.title || item.voice || item.translate || item.name || '');
            var nextVoice = trim([voiceHint, itemTitle].filter(function (x) { return !!x; }).join(' | '));
            var url = lumioFixUrl(lumioUrlFromItem(item), host);

            if (ctx.serial && item.season && parseInt(item.season, 10) !== ctx.season) return;
            if (ctx.serial && (method === 'call' || method === 'link') && itemTitle && !lumioSeasonMatch(itemTitle, ctx.season)) return;

            /* из «похожих» идём только по совпадающему названию, иначе включится чужой фильм */
            if (item.similar && !matchTitle({ Title: itemTitle + (item.year ? ' (' + item.year + ')' : '') }, ctx)) return;

            var season = item.season ? parseInt(item.season, 10) : (parent && parent.season) || 0;
            var episode = item.episode ? parseInt(item.episode, 10) : (parent && parent.episode) || 0;

            var hasPlayable = (method === 'play') ||
                (item.quality && typeof item.quality === 'object') ||
                (method !== 'call' && method !== 'link' && /\.(m3u8|mp4)(\?|$)/i.test(url));

            if (hasPlayable) {
                out.push({
                    item: item,
                    balancer: balancer,
                    host: host,
                    voiceHint: voiceHint,
                    season: season || ctx.season,
                    episode: episode || 1
                });
            } else if ((method === 'call' || method === 'link') && url && depth < LUMIO_MAX_DEPTH) {
                pendingCalls.push({
                    url: url,
                    balancer: balancer,
                    host: host,
                    voiceHint: nextVoice,
                    season: season,
                    episode: episode,
                    depth: depth + 1
                });
            }
        });
    }

    function lumioSearch(ctx, cfg, mbps, done) {
        if (isOffline()) return done({ list: [], rejected: [] }, false);

        var auth = lumioAuth();
        var params = lumioParams(ctx);
        var balancers = lumioBalancers(cfg);
        if (!balancers.length) return done({ list: [], rejected: [] }, false);

        var entries = [];
        var alive = 0;
        var lastStatus = '';
        var lastHint = '';
        var finished = false;
        var active = 0;
        var callsDone = 0;
        var MAX_FOLLOW_UPS = 10;

        function finish() {
            if (finished) return;
            finished = true;
            var ranked = lumioRank(entries, ctx, cfg, mbps);
            lastLumioDiag = 'ответили ' + alive + '/' + balancers.length +
                (alive === 0 && lastStatus ? ' [HTTP ' + lastStatus + (lastHint ? ': ' + escHtml(lastHint) : '') + ']' : '') +
                ', сырых ' + entries.length + ', отсеяно ' + (ranked.rejected ? ranked.rejected.length : 0);
            log('lumio total streams', entries.length, 'from', alive, 'balancers,', ranked.list.length, 'usable', lastStatus);
            done(ranked, alive > 0);
        }

        function checkDone() {
            if (active === 0) finish();
        }

        function runFollowUps(queue) {
            each(queue, function (call) {
                if (callsDone >= MAX_FOLLOW_UPS) return;
                callsDone++;
                active++;
                lumioGetJSON(call.url, auth, function (json) {
                    active--;
                    if (finished) return;
                    if (json) {
                        var nextQueue = [];
                        lumioExtract(json, call.balancer, call.host, call.voiceHint, ctx, call.depth, entries, nextQueue, call);
                        runFollowUps(nextQueue);
                    }
                    checkDone();
                });
            });
        }

        each(balancers, function (bal) {
            var url = auth.host + '/lite/' + encodeURIComponent(bal) + '?' + params;
            active++;
            lumioGetJSON(url, auth, function (json, status, hint) {
                active--;
                if (finished) return;
                if (json) {
                    alive++;
                    var nextQueue = [];
                    lumioExtract(json, bal, auth.host, '', ctx, 0, entries, nextQueue);
                    runFollowUps(nextQueue);
                } else {
                    lastStatus = (status === 200) ? '200/не-JSON' : String(status || 0);
                    if (hint) lastHint = hint;
                    log('lumio balancer failed', bal, lastStatus, hint || '');
                }
                checkDone();
            });
        });
    }

    function playLumio(candidate, ctx) {
        var L = window.Lampa;
        if (!L || !L.Player || !L.Player.play) {
            noty('Плеер Lampa недоступен');
            return false;
        }
        var movie = ctx.movie || {};
        var poster = movie.img || '';
        if (!poster && movie.poster_path && L.Api && L.Api.img) poster = L.Api.img(movie.poster_path);

        if (ctx.serial && candidate.voiceKey && movie.id) {
            saveSeriesVoice(movie.id, candidate.voiceKey, candidate.voiceLabel);
        }

        function item(c, series) {
            var obj = {
                title: c.title + (series ? ' · S' + c.season + 'E' + c.episode : '') + (c.voice ? ' · ' + c.voice : ''),
                url: c.url,
                poster: poster,
                card: movie
            };
            if (c.quality) obj.quality = c.quality;
            return obj;
        }

        var series = ctx.serial && candidate.playlist && candidate.playlist.length > 1;
        var playIdx = 0;
        if (series) {
            for (var pi = 0; pi < candidate.playlist.length; pi++) {
                if (candidate.playlist[pi].id === candidate.id) { playIdx = pi; break; }
            }
        }
        var queue = series ? candidate.playlist.map(function (c) { return item(c, true); }) : null;
        var playObj = series ? queue[playIdx] : item(candidate, false);

        try {
            if (movie.id && L.Favorite && L.Favorite.add) L.Favorite.add('history', movie, 100);
            if (L.Player.playlist) L.Player.playlist(queue || [playObj]);
            L.Player.play(playObj);
            log('lumio play', candidate.balancer, candidate.info.res + 'p', candidate.voice, candidate.url);
            return true;
        } catch (e) {
            log('lumio play error', e);
            return false;
        }
    }

    function targetRes(cfg, mbps) {
        if (cfg.quality !== 'auto') return parseInt(cfg.quality, 10);
        var C = mbps * cfg.ratio / 100;
        return C >= 3 ? 1080 : 720;
    }

    function meetsTarget(c, cfg, mbps) {
        var want = targetRes(cfg, mbps);
        if (c.H !== 2 || c.d !== 0) return false;
        if (cfg.quality === 'auto' ? c.info.res < want : c.info.res !== want) return false;

        if (!c.source) {
            if (c.seeds > 0 && c.seeds < 5) return false;
            if (cfg.voices && cfg.voices.length > 0 && !c.voiceKey) return false;
            var tKey = c.raw && c.raw.Tracker ? 'tracker:' + lower(trim(c.raw.Tracker)) : '';
            if (tKey && sourceTrustScore(tKey) < -10) return false;
        }

        return cfg.priority !== 'voice' || !cfg.voices.length || c.key[4] >= 200;
    }

    function lumioAllowed(cfg) {
        return cfg.sourceMode !== 'torrent_only' && !isOffline();
    }

    function needLumio(list, cfg, mbps) {
        if (!lumioAllowed(cfg)) return false;
        if (cfg.sourceMode === 'online' || cfg.sourceMode === 'lumio_only') return true;
        for (var i = 0; i < list.length; i++) if (meetsTarget(list[i], cfg, mbps)) return false;
        return true;
    }

    function withBonus(c, bonus) {
        var copy = {}, k;
        for (k in c) if (c.hasOwnProperty(k)) copy[k] = c[k];
        copy.key = c.key.slice(0);
        copy.key[copy.key.length - 1] += bonus;
        copy.sourceBonus = bonus;
        return copy;
    }

    function adaptiveTorrentBonus(c, onlineHasVoice, baseBonus) {
        var b = baseBonus;

        if (c.seeds <= 2) b -= 100;
        else if (c.seeds <= 4) b -= 60;

        if (!c.voiceKey && onlineHasVoice) b -= 80;
        return Math.max(0, b);
    }

    function unifyPool(torrents, online, cfg) {
        if (!online.length) return torrents.slice(0);
        if (!torrents.length) return online.slice(0);
        var bonus = cfg.sourceBonus >= 0 ? cfg.sourceBonus : SOURCE_BONUS_DEFAULT;
        var preferOnline = cfg.sourceMode === 'online';
        var onlineHasVoice = false;
        for (var i = 0; i < online.length; i++) {
            if (online[i] && online[i].voiceKey) { onlineHasVoice = true; break; }
        }
        return torrents.map(function (c) {
            return withBonus(c, preferOnline ? 0 : adaptiveTorrentBonus(c, onlineHasVoice, bonus));
        }).concat(online.map(function (c) {
            return withBonus(c, preferOnline ? bonus : 0);
        })).sort(compareCandidates);
    }

    function lumioOnce(ctx, cfg, mbps) {
        var result = null, started = false, waiting = [];
        return function (callback) {
            if (result) return callback && callback(result.list, result.alive);
            if (callback) waiting.push(callback);
            if (started) return;
            started = true;
            lumioSearch(ctx, cfg, mbps, function (ranked, alive) {
                result = { list: ranked.list, alive: alive };
                var queue = waiting;
                waiting = [];
                each(queue, function (cb) { cb(result.list, result.alive); });
            });
        };
    }

    function lumioTag(c) {
        return 'Lumio (' + (c.balancer || 'online') + '): ' + (c.info.res ? c.info.res + 'p' : 'auto') +
            (c.voice ? ' · ' + c.voice : '');
    }

    function resetAutoplay() {
        if (autoplay) clearTimeout(autoplay.timer);
        autoplay = null;
    }

    function clearOnlineWatch(s) {
        if (!s) return;
        if (s.onlinePoll) {
            clearTimeout(s.onlinePoll);
            s.onlinePoll = null;
        }
        if (s.onlineCleanup) {
            try { s.onlineCleanup(); } catch (e) {}
            s.onlineCleanup = null;
        }
    }

    function clearWatchdog() {
        if (!activeSession) return;
        if (activeSession.timer) {
            clearTimeout(activeSession.timer);
            activeSession.timer = null;
        }
        if (activeSession.speedTimer) {
            clearTimeout(activeSession.speedTimer);
            activeSession.speedTimer = null;
        }
        clearOnlineWatch(activeSession);
    }

    function clearDestroyWatch(s) {
        if (s && s.destroyCleanup) {
            try { s.destroyCleanup(); } catch (e) {}
            s.destroyCleanup = null;
        }
        if (s && s.waitPlayerTimer) {
            clearTimeout(s.waitPlayerTimer);
            s.waitPlayerTimer = null;
        }
    }

    function endSession() {
        clearWatchdog();
        clearDestroyWatch(activeSession);
        activeSession = null;
        resetAutoplay();
    }

    function torrServerUrl() {
        var two = sget('torrserver_use_link', 'one') === 'two';
        return sget(two ? 'torrserver_url_two' : 'torrserver_url', '') ||
            sget('torrserver_url', '') || sget('torrserver_url_two', '');
    }

    function ensureTorrServer() {
        if (!torrServerUrl()) {
            sset('torrserver_url', TORRSERVER_DEFAULT);
            sset('torrserver_use_link', 'one');
            noty('TorrServer не был задан, указан ' + TORRSERVER_DEFAULT);
        }
    }

    function checkServer(done) {
        var finished = false, guard, xhr;
        function finish(ok) {
            if (finished) return;
            finished = true;
            clearTimeout(guard);
            done(ok);
        }
        try {
            xhr = new window.XMLHttpRequest();
            xhr.open('POST', fixUrl(torrServerUrl() || TORRSERVER_DEFAULT) + '/settings', true);
            xhr.onload = function () { finish(xhr.status > 0); };
            xhr.onerror = xhr.onabort = xhr.ontimeout = function () { finish(false); };
            guard = setTimeout(function () {
                finish(false);
                try { xhr.abort(); } catch (e) {}
            }, SERVER_PING_TIMEOUT);
            xhr.send(JSON.stringify({ action: 'get' }));
        } catch (e) {
            finish(false);
        }
    }

    function openList(ctx) {
        var movie = ctx.movie;
        var title = movie.title || movie.name;
        window.Lampa.Activity.push({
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

    function sameActivity(activity) {
        try {
            var active = window.Lampa.Activity.active();
            return !activity || !active || active.activity === activity;
        } catch (e) {
            return true;
        }
    }

    function newSession(list, ctx, cfg, prev, activity) {
        return {
            list: list, idx: 0, ctx: ctx, cfg: cfg, prev: prev, activity: activity,
            timer: null, onlinePoll: null, onlineCleanup: null,
            attempts: 0, onlineAttempts: 0, tried: {}, badHosts: {}, proxyTried: {},
            current: null, opened: false, switching: false, playerSawOpen: false
        };
    }

    function fetchTorrentStats(hash, done) {
        var finished = false, guard, xhr;
        function finish(data) {
            if (finished) return;
            finished = true;
            clearTimeout(guard);
            done(data);
        }
        if (!hash) return finish(null);
        try {
            xhr = new window.XMLHttpRequest();
            xhr.open('POST', fixUrl(torrServerUrl() || TORRSERVER_DEFAULT) + '/torrents', true);
            xhr.onload = function () {
                var json = null;
                if (xhr.status >= 200 && xhr.status < 300 && xhr.responseText) {
                    try { json = JSON.parse(xhr.responseText); } catch (e) {}
                }
                finish(json);
            };
            xhr.onerror = xhr.onabort = xhr.ontimeout = function () { finish(null); };
            guard = setTimeout(function () {
                finish(null);
                try { xhr.abort(); } catch (e) {}
            }, SERVER_PING_TIMEOUT);
            xhr.send(JSON.stringify({ action: 'get', hash: hash }));
        } catch (e) {
            finish(null);
        }
    }

    function startTorrentSpeedWatch(session) {
        if (!session || !session.cfg || !session.cfg.checkFilmSpeed || !session.cfg.autoRetry) return;
        var cur = session.current;
        if (!cur || cur.source === 'lumio' || !cur.hash) return;
        var maxSec = clamp(session.cfg.speedCheckSec || SPEED_CHECK_SEC_DEFAULT, 6, 40);
        var startedAt = Date.now();
        var prevBytes = -1, prevTime = 0, peakMbps = 0, okHits = 0, prevVidTime = -1, vidAdvHits = 0;
        var reqMbps = cur.bitrate > 0 ? cur.bitrate : (RES_MIN_BITRATE[cur.info && cur.info.res] || 0);
        var trackerKey = cur.raw && cur.raw.Tracker ? 'tracker:' + lower(trim(cur.raw.Tracker)) : '';

        function stopWatch() {
            if (session.speedTimer) {
                clearTimeout(session.speedTimer);
                session.speedTimer = null;
            }
        }

        function tick() {
            if (activeSession !== session || session.current !== cur) return stopWatch();
            var elapsed = (Date.now() - startedAt) / 1000;
            fetchTorrentStats(cur.hash, function (st) {
                if (activeSession !== session || session.current !== cur) return stopWatch();
                var now = Date.now();
                var actualMbps = 0;
                var peers = -1;
                if (st && typeof st === 'object') {
                    if (typeof st.download_speed === 'number' && st.download_speed > 0) {
                        actualMbps = (st.download_speed * 8) / 1000000;
                    }
                    var bytes = typeof st.preloaded_bytes === 'number' ? st.preloaded_bytes : (typeof st.loaded_size === 'number' ? st.loaded_size : -1);
                    if (bytes >= 0) {
                        if (prevBytes >= 0 && bytes > prevBytes && now > prevTime) {
                            var deltaMbps = ((bytes - prevBytes) * 8) / ((now - prevTime) / 1000) / 1000000;
                            if (deltaMbps > actualMbps) actualMbps = deltaMbps;
                        }
                        prevBytes = bytes;
                        prevTime = now;
                    }
                    if (typeof st.active_peers === 'number') peers = st.active_peers;
                    else if (typeof st.connected_seeders === 'number') peers = st.connected_seeders;
                } else {

                    return stopWatch();
                }
                if (actualMbps > peakMbps) peakMbps = actualMbps;
                var cmp = checkSpeedMatch(actualMbps, reqMbps, session.mbps, session.cfg);
                log('film speed', cur.hash.slice(0, 8), cmp.actual + ' Mbps', 'need>=' + cmp.floor, 'peers=' + peers);
                if (cmp.ok) {
                    okHits++;
                    if (okHits >= 2 || actualMbps >= reqMbps * 1.15) {
                        if (trackerKey) recordSourceResult(trackerKey, true);
                        return stopWatch();
                    }
                } else {
                    okHits = 0;
                }
                var vid = null;
                try {
                    vid = (window.Lampa && window.Lampa.PlayerVideo && window.Lampa.PlayerVideo.video && window.Lampa.PlayerVideo.video()) ||
                        (window.Lampa && window.Lampa.Player && window.Lampa.Player.video && window.Lampa.Player.video()) ||
                        (window.document && window.document.querySelector && window.document.querySelector('video'));
                } catch (e) {}

                if (vid && vid.paused) {
                    startedAt = Date.now();
                    session.speedTimer = setTimeout(tick, 2000);
                    return;
                }
                if (vid && typeof vid.currentTime === 'number' && vid.currentTime > 0) {
                    if (prevVidTime >= 0 && vid.currentTime - prevVidTime > 0.3) {
                        vidAdvHits++;
                        startedAt = Date.now();
                        if (vidAdvHits >= 2) {
                            if (trackerKey) recordSourceResult(trackerKey, true);
                            return stopWatch();
                        }
                    }
                    prevVidTime = vid.currentTime;
                }
                var cachedFull = st && typeof st.torrent_size === 'number' && st.torrent_size > 0 &&
                    typeof st.bytes_read === 'number' && st.bytes_read >= st.torrent_size * 0.95;
                if (cachedFull) return stopWatch();
                if (elapsed >= maxSec) {
                    var finalCmp = checkSpeedMatch(peakMbps, reqMbps, session.mbps, session.cfg);
                    if (!finalCmp.ok || peers === 0) {
                        if (pickNext(session) < 0) {

                            stopWatch();
                            return noty('Низкая скорость (' + round1(peakMbps) + ' Мбит/с), замены нет — продолжаю ждать');
                        }
                        if (trackerKey) recordSourceResult(trackerKey, false);
                        noty('Мало скорости (' + round1(peakMbps) + ' из ' + round1(finalCmp.floor) + ' Мбит/с), меняю раздачу…');
                        stopWatch();
                        closePlayer(session);
                        advance(session);
                        return;
                    }
                    if (trackerKey) recordSourceResult(trackerKey, true);
                    return stopWatch();
                }
                session.speedTimer = setTimeout(tick, 2000);
            });
        }
        stopWatch();
        session.speedTimer = setTimeout(tick, 2000);
    }

    function attachDestroyWatch(session) {
        if (!session || session.destroyCleanup) return;
        var L = window.Lampa;
        var listener = L && L.Player && L.Player.listener;
        function onDestroy() {
            if (session.switching || activeSession !== session) return;
            var watchedLongEnough = session.opened && session.startedAt && (Date.now() - session.startedAt >= 30000);
            var watchedCandidate = session.current;
            var watchedCtx = session.ctx;
            endSession();
            if (watchedLongEnough) setTimeout(function () { promptFeedback(watchedCandidate, watchedCtx); }, 500);
        }
        try {
            if (listener && listener.follow) listener.follow('destroy', onDestroy);
        } catch (e) {}
        session.destroyCleanup = function () {
            try {
                if (listener && listener.remove) listener.remove('destroy', onDestroy);
            } catch (e) {}
        };
    }

    function waitForTorrentPlayer(session) {
        if (!session || session.waitPlayerTimer) return;
        attachDestroyWatch(session);
        function check() {
            if (activeSession !== session || !session.current || session.current.source === 'lumio') return;
            var opened = false;
            try { opened = !!(window.Lampa && window.Lampa.Player && window.Lampa.Player.opened && window.Lampa.Player.opened()); } catch (e) {}
            if (opened) {
                session.waitPlayerTimer = null;
                session.startedAt = Date.now();
                startTorrentSpeedWatch(session);
                return;
            }
            session.waitPlayerTimer = setTimeout(check, 1000);
        }
        session.waitPlayerTimer = setTimeout(check, 1000);
    }

    function markOpened() {
        var s = activeSession;
        if (!s || s.opened || !s.current) return;
        s.opened = true;
        s.startedAt = Date.now();
        clearWatchdog();

        if (s.ctx.serial && s.current.voiceKey && s.ctx.movie.id) {
            saveSeriesVoice(s.ctx.movie.id, s.current.voiceKey, s.current.voiceLabel);
        }
        if (s.current.source === 'lumio') {
            if (s.current.balancer) recordSourceResult('lumio:' + s.current.balancer, true);
        } else {
            waitForTorrentPlayer(s);
        }
    }

    function play(session, idx) {
        var candidate = session.list[idx];
        if (candidate.source === 'lumio') return playOnline(session, idx);
        var ctx = session.ctx;
        var raw = candidate.raw;
        var movie = ctx.movie;
        var L = window.Lampa;
        var poster = movie.img || '';

        if (!poster && movie.poster_path && L.Api && L.Api.img) poster = L.Api.img(movie.poster_path);

        endSession();
        if (!L.Torrent || !L.Torrent.start) return openList(ctx);
        ensureTorrServer();

        activeSession = session;
        session.idx = idx;
        session.current = candidate;
        session.attempts++;
        session.tried[candidate.id] = true;
        session.opened = false;

        autoplay = !ctx.serial && bool('sp_autoplay', true)
            ? { until: Date.now() + 120000, files: [], timer: null }
            : null;

        try {
            if (session.attempts === 1 && movie.id && L.Favorite && L.Favorite.add) L.Favorite.add('history', movie, 100);
            L.Torrent.start({
                Title: candidate.title,
                title: candidate.title,
                MagnetUri: raw.MagnetUri,
                Link: raw.Link,
                Size: raw.Size,
                Seeders: raw.Seeders,
                Tracker: raw.Tracker,
                poster: poster
            }, movie);

            if (L.Torrent.back) {
                L.Torrent.back(function () {
                    if (!session.switching && activeSession === session) endSession();
                    toggle(session.prev);
                });
            }
        } catch (e) {
            log('start', e);
            endSession();
            return openList(ctx);
        }

        if (session.cfg.autoRetry && !session.opened &&
            (pickNext(session) >= 0 || (!session.lumioLoaded && session.lumio && lumioAllowed(session.cfg)))) {
            var seconds = clamp(session.cfg.startTimeout || 20, 10, 60);
            session.timer = setTimeout(function () { onStartTimeout(session); }, seconds * 1000);
        }
    }

    function pickNext(session) {
        var list = session.list;
        var i;

        function usable(c) {
            if (session.tried[c.id] || c.bad || c.H <= 0) return false;
            if (c.source === 'lumio') {
                if (c.host && session.badHosts && session.badHosts[c.host]) return false;
                return (session.onlineAttempts || 0) <= MAX_ONLINE_RETRIES;
            }
            return session.attempts <= MAX_AUTO_RETRIES;
        }

        if (session.attempts >= 2 && session.current.info.res === 2160 && session.cfg.quality !== '2160p') {
            for (i = 0; i < list.length; i++) if (list[i].info.res === 1080 && usable(list[i])) return i;
        }
        for (i = session.idx + 1; i < list.length; i++) if (usable(list[i])) return i;
        for (i = 0; i < session.idx; i++) if (usable(list[i])) return i;
        return -1;
    }

    function closeTorrentModal(session) {
        if (controllerName() !== 'modal') return false;
        var controller = window.Lampa.Controller;
        session.switching = true;
        try {
            if (controller.back) controller.back();
            else if (controller.trigger) controller.trigger('back');
        } catch (e) {
            log('close', e);
        }
        session.switching = false;
        return controllerName() !== 'modal';
    }

    function onStartTimeout(session) {
        if (activeSession !== session || session.opened) return;
        session.timer = null;

        checkServer(function (serverAlive) {
            if (activeSession !== session || session.opened) return;

            if (!serverAlive || isOffline()) {
                endSession();
                return noty(serverAlive ? 'Нет сети — проверьте подключение' : 'MonoServer не отвечает — запустите его и повторите');
            }

            var next = pickNext(session);
            var enough = next >= 0 && (session.list[next].source === 'lumio' ||
                meetsTarget(session.list[next], session.cfg, session.mbps));

            if (!enough && !session.lumioLoaded && session.lumio && lumioAllowed(session.cfg)) {
                noty('Торрент не отвечает, проверяю Lumio…');
                return session.lumio(function (online) {
                    if (activeSession !== session || session.opened) return;
                    addOnline(session, online);
                    advance(session);
                });
            }
            advance(session);
        });
    }

    function addOnline(session, online) {
        session.lumioLoaded = true;
        session.list = unifyPool(session.list, online, session.cfg);
        for (var i = 0; i < session.list.length; i++) {
            if (session.list[i].id === session.current.id) session.idx = i;
        }
    }

    function advance(session) {
        var next = pickNext(session);

        if (next < 0) return noty('Замены нет — жду раздачу. «Назад», чтобы выбрать другую');

        markBadHash(session.current.id);
        resetAutoplay();

        if (!closeTorrentModal(session)) {
            endSession();
            return noty('Раздача не отвечает — нажмите «Назад» и выберите другую');
        }

        var candidate = session.list[next];
        noty('Нет ответа, пробую: ' + (candidate.source === 'lumio' ? lumioTag(candidate) : shortText(candidate)));

        session.timer = setTimeout(function () {
            if (activeSession !== session) return;
            if (!sameActivity(session.activity)) return endSession();
            play(session, next);
        }, 700);
    }

    function closePlayer(session) {
        var L = window.Lampa;
        session.switching = true;
        try {
            if (L && L.Player && L.Player.close) {
                L.Player.close();
            } else if (controllerName() === 'player' && L && L.Controller) {
                if (L.Controller.back) L.Controller.back();
                else if (L.Controller.trigger) L.Controller.trigger('back');
            }
        } catch (e) {
            log('close player', e);
        }
        session.switching = false;
    }

    function onOnlineFail(session, reason) {
        if (activeSession !== session || session.opened) return;
        clearWatchdog();
        if (isOffline()) {
            endSession();
            return noty('Нет сети — проверьте подключение');
        }
        var cur = session.current;
        var strategy = (session.cfg && session.cfg.retryStrategy) || 'switch_release';
        if (cur && cur.source === 'lumio' && session.cfg && session.cfg.proxyAuto &&
            (strategy === 'rotate_proxy' || strategy === 'proxy_only')) {
            var proxies = proxyList();
            var triedCount = session.proxyTried[cur.id] || 0;
            if (proxies.length > 0 && triedCount < proxies.length) {
                var nextProxy = triedCount === 0 ? currentProxy() : rotateProxy();
                session.proxyTried[cur.id] = triedCount + 1;
                if (!cur.origUrl) cur.origUrl = cur.url;
                cur.url = applyProxy(cur.origUrl, nextProxy);
                if (cur.origQuality === undefined) cur.origQuality = cur.quality;
                if (cur.origQuality) {
                    var pq = {};
                    for (var qk in cur.origQuality) {
                        if (cur.origQuality.hasOwnProperty(qk)) pq[qk] = applyProxy(cur.origQuality[qk], nextProxy);
                    }
                    cur.quality = pq;
                }
                log('lumio retry via proxy', triedCount + 1, '/', proxies.length, nextProxy);
                closePlayer(session);
                noty('Проблема с загрузкой, пробую прокси ' + (triedCount + 1) + '/' + proxies.length);
                session.timer = setTimeout(function () {
                    if (activeSession !== session) return;
                    if (!sameActivity(session.activity)) return endSession();
                    playOnline(session, session.idx);
                }, 300);
                return;
            }
            if (strategy === 'proxy_only') {
                return noty('Прокси исчерпаны — жду поток. «Назад», чтобы выбрать другой');
            }
        }
        var failedHost = (cur && cur.host) || '';
        if (failedHost) session.badHosts[failedHost] = true;
        var next = pickNext(session);

        if (next < 0) {
            if (failedHost) delete session.badHosts[failedHost];
            return noty('Замены нет — жду поток. «Назад», чтобы выбрать другой');
        }
        if (failedHost) markBadHost(failedHost);
        if (cur && cur.balancer) recordSourceResult('lumio:' + cur.balancer, false);
        log('lumio fail', reason, failedHost, '-> next idx', next);
        closePlayer(session);
        var candidate = session.list[next];
        noty((reason === 'error' ? 'Ошибка потока' : 'Поток не грузится') +
            (failedHost ? ' (' + escHtml(failedHost) + ')' : '') + ', пробую: ' +
            (candidate.source === 'lumio' ? lumioTag(candidate) : shortText(candidate)));
        session.timer = setTimeout(function () {
            if (activeSession !== session) return;
            if (!sameActivity(session.activity)) return endSession();
            play(session, next);
        }, 300);
    }

    function attachOnlineWatch(session) {
        var L = window.Lampa;
        var videoEl = null;
        var listener = L && L.Player && L.Player.listener;
        function onReady() {
            if (activeSession !== session || session.opened) return;
            log('lumio ready', session.current && session.current.host);
            markOpened();
        }
        function onErr() {
            if (activeSession !== session || session.opened) return;
            onOnlineFail(session, 'error');
        }
        attachDestroyWatch(session);
        function onTimeUpdate(e) {
            if (activeSession !== session || session.opened) return;
            var t = (e && typeof e.current === 'number') ? e.current : (videoEl ? videoEl.currentTime : 0);
            if (t > 0.2) onReady();
        }
        function bindVideo() {
            if (videoEl) return;
            try {
                var v = (L && L.PlayerVideo && L.PlayerVideo.video && L.PlayerVideo.video()) ||
                    (L && L.Player && L.Player.video && L.Player.video()) ||
                    (window.document && window.document.querySelector && window.document.querySelector('video'));
                if (!v || !v.addEventListener) return;
                videoEl = v;
                v.addEventListener('playing', onReady);
                v.addEventListener('error', onErr);
                v.addEventListener('timeupdate', onTimeUpdate);
            } catch (e) {}
        }
        function onListener(e) {
            if (!e) return;
            if (e.type === 'error') return onErr();
            if (e.type === 'timeupdate') return onTimeUpdate(e);
            if (e.type === 'playing' || e.type === 'canplay') return onReady();
        }
        try {
            if (listener && listener.follow) {
                listener.follow('error', onListener);
                listener.follow('timeupdate', onListener);
                listener.follow('playing', onListener);
                listener.follow('canplay', onListener);
            }
        } catch (e) {}
        session.onlineCleanup = function () {
            try {
                if (videoEl && videoEl.removeEventListener) {
                    videoEl.removeEventListener('playing', onReady);
                    videoEl.removeEventListener('error', onErr);
                    videoEl.removeEventListener('timeupdate', onTimeUpdate);
                }
            } catch (e) {}
            try {
                if (listener && listener.remove) {
                    listener.remove('error', onListener);
                    listener.remove('timeupdate', onListener);
                    listener.remove('playing', onListener);
                    listener.remove('canplay', onListener);
                }
            } catch (e) {}
        };
        function poll() {
            if (activeSession !== session || session.opened) return;
            var opened = false;
            try { opened = !!(L && L.Player && L.Player.opened && L.Player.opened()); } catch (e) {}
            if (opened) session.playerSawOpen = true;
            else if (session.playerSawOpen) {
                var watchedLong = session.opened && session.startedAt && (Date.now() - session.startedAt >= 30000);
                var wc = session.current, wctx = session.ctx;
                endSession();
                if (watchedLong) setTimeout(function () { promptFeedback(wc, wctx); }, 500);
                return;
            }
            bindVideo();
            if (videoEl) {
                if (videoEl.error || videoEl.networkState === 3) return onErr();
                if (videoEl.currentTime > 0.2 && !videoEl.paused) return onReady();
            }
            session.onlinePoll = setTimeout(poll, 1000);
        }
        bindVideo();
        session.onlinePoll = setTimeout(poll, 1000);
    }

    function playOnline(session, idx) {
        var candidate = session.list[idx];
        endSession();
        activeSession = session;
        session.idx = idx;
        session.current = candidate;
        session.onlineAttempts = (session.onlineAttempts || 0) + 1;
        session.tried[candidate.id] = true;
        session.opened = false;
        session.playerSawOpen = false;
        log('lumio pick', 'key=[' + candidate.key.join(',') + ']', candidate.why.join(', '));
        if (!playLumio(candidate, session.ctx)) {
            if (candidate.host) {
                session.badHosts[candidate.host] = true;
                markBadHost(candidate.host);
            }
            endSession();
            var next = pickNext(session);

            for (var i = 0; next < 0 && i < session.list.length; i++) {
                if (session.list[i].source !== 'lumio' && !session.tried[session.list[i].id]) next = i;
            }
            if (next >= 0) return play(session, next);
            return noty('Не удалось запустить поток Lumio');
        }
        if (session.cfg.autoRetry) {
            attachOnlineWatch(session);
            var seconds = clamp(session.cfg.onlineTimeout || ONLINE_TIMEOUT_DEFAULT, 8, 60);
            session.timer = setTimeout(function () { onOnlineFail(session, 'timeout'); }, seconds * 1000);
        }
    }

    function onTorrentFile(e) {

        if (e.type === 'onenter') return resetAutoplay();
        if (e.type === 'list_open') return markOpened();
        if (e.type !== 'render' || !e.item) return;
        markOpened();

        if (!autoplay) return;
        if (Date.now() > autoplay.until) return resetAutoplay();

        var el = e.element || {};
        var current = autoplay;
        current.files.push({ item: e.item, size: parseFloat(el.length || el.size) || 0 });
        clearTimeout(current.timer);
        current.timer = setTimeout(function () {
            if (autoplay !== current) return;
            var files = current.files.sort(function (a, b) { return b.size - a.size; });
            autoplay = null;
            var player = window.Lampa.Player;
            if (player && player.opened && player.opened()) return;
            if (files.length === 1 || (files[1].size > 0 && files[0].size > files[1].size * 3)) {
                files[0].item.trigger('hover:enter');
            }
        }, 600);
    }

    function shortText(c) {
        return (c.info.res ? c.info.res + 'p' : 'качество ?') +
            (c.voice ? ' · ' + c.voice : '') +
            (c.gb ? ' · ' + round1(c.gb) + ' ГБ' : '') +
            ' · сиды ' + c.seeds;
    }

    function reasonText(c) {
        var p = c.info;
        var video = [p.hevc ? 'HEVC' : p.avc ? 'AVC' : p.av1 ? 'AV1' : '',
            p.hdr10 ? 'HDR10' : p.hdr ? 'HDR' : '', p.dv ? 'DV' : ''].filter(function (x) { return !!x; }).join(' ');
        return [
            (p.res || '?') + 'p',
            (c.gb ? round1(c.gb) + ' ГБ' : 'размер ?') + (c.episodes > 1 ? ' (' + c.episodes + ' сер.)' : ''),
            c.bitrate ? '~' + round1(c.bitrate) + ' Мбит/с' : '',
            video,
            c.voice || 'озвучка ?',
            p.audioCount > 1 ? p.audioCount + ' дор.' : '',
            'сиды ' + c.seeds
        ].filter(function (x) { return !!x; }).join(' · ');
    }

    function describe(c) {
        if (c.source === 'lumio') {
            return {
                title: lumioTag(c),
                subtitle: 'H=' + c.H + ' · T=' + (c.T - c.d) + ' · S=' + c.key[c.key.length - 1],
                candidate: c
            };
        }
        var marks = [];
        if (c.matchedSavedVoice) marks.push('★ запомнена');
        if (c.bad) marks.push('⚠ не ответила ранее');
        return {
            title: reasonText(c),
            subtitle: 'H=' + c.H + ' · T=' + (c.T - c.d) + ' · S=' + c.S +
                (c.info.release ? ' · ' + c.info.release : '') +
                (marks.length ? ' · ' + marks.join(' ') : '') + '<br>' +
                c.title.replace(/&/g, '&amp;').replace(/</g, '&lt;'),
            candidate: c
        };
    }

    function logTop(ranked, mbps, cfg) {
        var best = ranked.list[0];
        each(ranked.list.slice(0, 5), function (c, i) {
            log('#' + (i + 1), 'key=[' + c.key.join(',') + ']', reasonText(c), '|', c.title, '|', c.why.join(', '));
        });
        log('потолок битрейта C=' + round1(mbps * cfg.ratio / 100), 'Мбит/с, режим', cfg.priority);

        var lost = (ranked.rejected || []).filter(function (r) { return r.info.res === 2160; });
        function other(r) { return r.rejected === 'title' || r.rejected === 'season' ? 1 : 0; }
        lost.sort(function (a, b) { return other(a) - other(b) || b.seeds - a.seeds; });
        if (!lost.length) log('отсеянных 4K нет');
        each(lost.slice(0, 3), function (r) {
            log('4K отсеян [' + r.rejected + ']', r.detail, '|', round1(r.gb), 'ГБ, сиды', r.seeds, '|', r.title);
        });

        if (best && best.info.res !== 2160) {
            var k4 = ranked.list.filter(function (c) { return c.info.res === 2160; })[0];
            if (k4) log('лучший 4K проиграл:', 'key=[' + k4.key.join(',') + ']', 'против', 'key=[' + best.key.join(',') + ']', '|', k4.title);
            else log('среди подходящих раздач 4K нет');
        }
    }

    function isSerial(movie) {
        return !!(movie.number_of_seasons || movie.first_air_date || movie.original_name);
    }

    function yearOf(date) {
        return parseInt(String(date || '').slice(0, 4), 10) || 0;
    }

    function buildContext(movie, season) {
        var serial = isSerial(movie);
        var titles = [], episodes = {};
        var lastEpisode = movie.last_episode_to_air;
        var lastYear = yearOf(movie.last_air_date);

        each([movie.title, movie.original_title, movie.name, movie.original_name], function (t) {
            var n = normalize(t);
            if (n && titles.indexOf(n) === -1) titles.push(n);
        });
        each(movie.seasons, function (s) {
            episodes[s.season_number] = s.episode_count;
            if (lastYear) lastYear = Math.max(lastYear, yearOf(s.air_date));
        });

        var runtime = serial
            ? (movie.episode_run_time && movie.episode_run_time[0]) || (lastEpisode && lastEpisode.runtime)
            : movie.runtime;

        return {
            movie: movie,
            serial: serial,
            season: season || 1,
            seasonCount: movie.number_of_seasons || 1,
            episodes: episodes,
            aired: lastEpisode ? { season: lastEpisode.season_number, count: lastEpisode.episode_number } : null,
            titles: titles,
            year: yearOf(movie.release_date || movie.first_air_date),
            lastYear: lastYear,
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

        var saved = loadJsonMap('sp_seasons');
        var current = saved[movie.id] || seasons[seasons.length - 1];

        select('Выберите сезон', seasons.map(function (n) {
            return { title: 'Сезон ' + n, season: n, selected: n === current };
        }), function (item) {
            var keys = Object.keys(saved);
            if (keys.length >= SEASONS_MAX) delete saved[keys[0]];
            saved[movie.id] = item.season;
            sset('sp_seasons', saved);
            done(item.season);
        });
    }

    function smartPlay(movie, activity) {
        if (busy && busyActivity === activity) return noty('Уже ищу, подождите…');

        endSession();
        releaseBusy();
        var myJob = ++job;
        busy = true;
        busyActivity = activity;

        function stale() { return myJob !== job; }

        function fail(e) {
            releaseBusy();
            log('error', e);
            noty('Умный запуск: ошибка, подробности в консоли');
        }

        function onRanked(ctx, cfg, mbps, ranked, responded, loader) {
            if (stale()) return;
            logTop(ranked, mbps, cfg);

            if (!needLumio(ranked.list, cfg, mbps)) return decide(ctx, cfg, mbps, ranked, responded, null, false, loader);

            noty(cfg.sourceMode === 'lumio_only' ? 'Ищу на Lumio…' :
                ranked.list.length ? 'Сравниваю с Lumio…' : 'На торрентах не нашёл — ищу на Lumio…');
            loader(function (online, lumioAlive) {
                if (stale()) return;
                try {
                    decide(ctx, cfg, mbps, ranked, responded, online, lumioAlive, loader);
                } catch (e) { fail(e); }
            });
        }

        function decide(ctx, cfg, mbps, ranked, responded, online, lumioAlive, loader) {
            releaseBusy();
            if (!sameActivity(activity)) return;

            var pool = unifyPool(ranked.list, online || [], cfg);

            if (!pool.length) {
                if (online) {
                    return noty(cfg.sourceMode === 'lumio_only' ? 'Lumio ничего не нашёл' :
                        (responded || lumioAlive) ? 'Ни на торрентах, ни на Lumio ничего нет' : 'Парсеры и Lumio не отвечают');
                }
                var reason = responded ? 'Подходящих раздач нет' : isOffline() ? 'Нет подключения к сети' : 'Парсеры не отвечают';
                return select(reason, [
                    { title: 'Открыть список торрентов', open: true },
                    { title: 'Отмена' }
                ], function (item) {
                    if (item.open) openList(ctx);
                });
            }

            var session = newSession(pool, ctx, cfg, controllerName(), activity);
            session.mbps = mbps;
            session.lumio = loader;
            session.lumioLoaded = online !== null;

            var best = pool[0];
            var warning = best.H === 0 ? 'Возможна буферизация. ' : '';

            if (best.source === 'lumio') {
                noty(warning + lumioTag(best));
                return play(session, 0);
            }

            if (!bool('sp_confirm', false)) {
                if (lumioAllowed(cfg)) {
                    return checkServer(function (serverAlive) {
                        if (stale() || !sameActivity(activity)) return;
                        if (serverAlive) {
                            noty(warning + 'Запускаю: ' + shortText(best));
                            return play(session, 0);
                        }
                        noty('TorrServer недоступен — запускаю онлайн (Lumio)…');
                        function launchOnline(onlineList) {
                            if (stale() || !sameActivity(activity)) return;
                            var oOnly = (onlineList || []).filter(function (c) { return c.source === 'lumio'; });
                            if (!oOnly.length) {
                                return noty('TorrServer недоступен (' + escHtml(fixUrl(torrServerUrl() || TORRSERVER_DEFAULT).replace(/\/\/[^@\/]*@/, '//')) + '), Lumio: 0 потоков (' + (lastLumioDiag || 'нет ответа') + ')');
                            }
                            var oSession = newSession(oOnly, ctx, cfg, session.prev, activity);
                            oSession.mbps = mbps;
                            oSession.lumio = loader;
                            oSession.lumioLoaded = true;
                            return playOnline(oSession, 0);
                        }
                        if (session.lumioLoaded) return launchOnline(pool);
                        loader(function (online) { launchOnline(online || []); });
                    });
                }
                noty(warning + 'Запускаю: ' + shortText(best));
                return play(session, 0);
            }

            var top = pool.slice(0, 4);
            var hd = pool.filter(function (c) { return c.info.res === 1080 && c.H > 0; })[0];
            if (hd && top.indexOf(hd) === -1) top.push(hd);
            if (warning) noty(warning);
            select('Топ раздач', top.map(describe), function (item) {
                play(session, pool.indexOf(item.candidate));
            });
        }

        function run(season) {
            if (stale()) return;
            busyTimer = setTimeout(function () {
                if (stale()) return;
                job++;
                releaseBusy();
                noty('Поиск завис — попробуйте ещё раз');
            }, SEARCH_GUARD);

            try {
                var ctx = buildContext(movie, season);
                getSpeed(function (mbps, source) {
                    if (stale()) return;
                    if (!sameActivity(activity)) return releaseBusy();
                    try {
                        var cfg = readSettings();
                        log('speed', mbps, source, 'context', ctx.titles, ctx.year, ctx.serial ? 'S' + ctx.season : 'movie');
                        var loader = lumioOnce(ctx, cfg, mbps);
                        if (cfg.sourceMode === 'lumio_only') {
                            return onRanked(ctx, cfg, mbps, { list: [], rejected: [], relaxed: 0 }, false, loader);
                        }
                        noty('Ищу раздачи…');

                        if (cfg.sourceMode === 'online' && !isOffline()) loader();
                        search(ctx, cfg, mbps, function (ranked, responded) {
                            try {
                                onRanked(ctx, cfg, mbps, ranked, responded, loader);
                            } catch (e) { fail(e); }
                        });
                    } catch (e) { fail(e); }
                });
            } catch (e) { fail(e); }
        }

        try {
            if (isSerial(movie)) chooseSeason(movie, run);
            else run(0);
        } catch (e) {
            fail(e);
        }
    }

    function addButton(activity, movie) {
        if (!activity || !activity.render || !movie || !bool('sp_enabled', true)) return;
        var render = activity.render();
        if (!render || render.find('.view--smart-play').length) return;

        var button = window.$('<div class="full-start__button selector view--smart-play">' + ICON +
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

    function setStyle(id, css) {
        var doc = window.document;
        var node = doc.getElementById(id);
        if (!css) {
            if (node && node.parentNode) node.parentNode.removeChild(node);
            return;
        }
        if (!node) {
            node = doc.createElement('style');
            node.id = id;
            (doc.head || doc.body).appendChild(node);
        }
        node.textContent = css;
    }

    function applyCss() {
        try {
            var hide = '';
            if (bool('sp_hide_cub', true)) {
                hide = CUB_SELECTORS + ' { display: none !important; }';
                var extra = trim(sget('sp_hide_cub_extra', '')).replace(/[{}<@;]/g, '');
                if (extra) hide += '\n' + extra + ' { display: none !important; }';
            }
            var prefsHide = '.settings-folder[data-component="' + PREFS + '"], ' +
                '.settings__body [data-component="' + PREFS + '"] { display: none !important; }';
            setStyle('sp-hide-cub', (hide ? hide + '\n' : '') + prefsHide);

            setStyle('sp-lite-css', !bool('sp_lite_css', true) ? '' : [
                '.head, .menu, .modal__content, .selectbox__content, .settings__content, .full-start__button, .card__view div' +
                    ' { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }',
                '.card__view, .card__img, .modal__content, .selectbox__content, .settings__content { box-shadow: none !important; }',
                '.card, .card__view, .full-start__button, .settings-param, .selectbox-item, .menu__item' +
                    ' { transition: none !important; }',
                '.card, .card__view { animation-duration: 0s !important; }',
                '.card__blur, .full-start__background.blur { -webkit-filter: none !important; filter: none !important; }',
                '.card.focus .card__view, .card.hover .card__view { outline: .3em solid #fff !important; outline-offset: .2em; }',
                '.full-start__button.focus, .settings-param.focus, .selectbox-item.focus { outline: .2em solid #fff !important; }'
            ].join('\n'));
        } catch (e) {
            log('css', e);
        }
    }

    function migrate() {
        if (!bool('sp_migrated_200', false)) {
            if (String(sget('sp_max_size_gb', '')) === '25') sset('sp_max_size_gb', '0');
            sset('sp_migrated_200', 'true');
        }
        if (!bool('sp_migrated_210', false)) {
            if (String(sget('sp_bitrate_ratio', '')) === '60') sset('sp_bitrate_ratio', '80');
            if (String(sget('sp_min_seeds', '')) === '3') sset('sp_min_seeds', '0');
            sset('sp_migrated_210', 'true');
        }
        if (!bool('sp_migrated_230', false)) {

            sset('sp_bad_hashes', {});
            sset('sp_migrated_230', 'true');
        }
        if (!bool('sp_migrated_250', false)) {
            if (sget('sp_lumio_fallback', '') === 'off' && !sget('sp_source_mode', '')) sset('sp_source_mode', 'torrent_only');
            sset('sp_migrated_250', 'true');
        }
    }

    function param(name, type, def, label, description, extra) {
        var data = {
            component: paramTarget,
            param: { name: name, type: type, 'default': def },
            field: { name: label }
        };
        if (description) data.field.description = description;
        for (var key in extra || {}) {
            if (key === 'onChange' || key === 'onRender') data[key] = extra[key];
            else data.param[key] = extra[key];
        }
        window.Lampa.SettingsApi.addParam(data);
    }

    function values(list, labels) {
        var out = {};
        each(list, function (v, i) { out[v] = labels ? labels[i] : String(v); });
        return out;
    }

    function updateSettings() {
        if (window.Lampa.Settings && window.Lampa.Settings.update) window.Lampa.Settings.update();
    }

    var QUALITY_LABELS = { 'auto': 'Авто', '2160p': '2160p', '1080p': '1080p', '720p': '720p' };
    var SOURCE_LABELS = {
        torrent: 'Торрент при равном качестве',
        online: 'Сначала быстрее (Lumio)',
        torrent_only: 'Только торренты',
        lumio_only: 'Только Lumio'
    };
    var MODE_LABELS = { quality: 'Качество важнее', balanced: 'Баланс', voice: 'Озвучка важнее' };

    function prefsSummary() {
        var cfg = readSettings();
        var voices = cfg.voices.slice(0, 3).map(function (v) { return v.label; }).join(' › ') || 'любая озвучка';
        if (cfg.voices.length > 3) voices += ' +' + (cfg.voices.length - 3);
        var filters = [];
        if (cfg.requireVoice) filters.push('только эти');
        if (cfg.avoidDts) filters.push('без DTS');
        if (cfg.avoidDv) filters.push('без DV-only');
        if (cfg.preferHevc) filters.push('HEVC');
        if (cfg.minSeeds > 0) filters.push('сиды ≥' + cfg.minSeeds);
        if (cfg.maxSize > 0) filters.push('≤' + cfg.maxSize + ' ГБ');
        return [QUALITY_LABELS[cfg.quality] || cfg.quality, voices, SOURCE_LABELS[cfg.sourceMode],
            MODE_LABELS[cfg.priority], filters.join(', ')].filter(function (x) { return !!x; }).join(' · ');
    }

    function voiceKeys() {
        return voiceList().map(function (v) { return v.key; });
    }

    function saveVoiceKeys(keys) {
        sset('sp_voice_priority', keys.join(',') || '-');
    }

    function voiceLabel(key) {
        return VOICES[key] ? VOICES[key].label : key;
    }

    function menu(title, items, onSelect, onBack) {
        window.Lampa.Select.show({ title: title, items: items, onSelect: onSelect, onBack: onBack });
    }

    function voiceMenu(back, focus) {
        var keys = voiceKeys();
        var rest = VOICE_CHOICES.filter(function (k) { return keys.indexOf(k) === -1; });
        var items = keys.map(function (k, i) {
            return { title: '☑ ' + (i + 1) + '. ' + voiceLabel(k), key: k, selected: k === focus };
        }).concat(rest.map(function (k) {
            return { title: '☐ ' + voiceLabel(k), key: k, selected: k === focus };
        }));
        if (keys.length > 1) items.push({ title: '⬆ Изменить порядок', order: true });
        items.push({ title: 'Готово', done: true });

        function close() {
            toggle(back);
            updateSettings();
        }

        menu('Озвучки по приоритету', items, function (item) {
            if (item.done) return close();
            toggle(back);
            if (item.order) return orderMenu(back);
            var now = voiceKeys();
            var at = now.indexOf(item.key);
            if (at === -1) now.push(item.key);
            else now.splice(at, 1);
            saveVoiceKeys(now);
            voiceMenu(back, item.key);
        }, close);
    }

    function orderMenu(back, focus) {
        menu('Нажмите, чтобы поднять выше', voiceKeys().map(function (k, i) {
            return { title: (i + 1) + '. ' + voiceLabel(k), key: k, selected: k === focus };
        }), function (item) {
            toggle(back);
            var now = voiceKeys();
            var at = now.indexOf(item.key);
            if (at > 0) {
                now.splice(at, 1);
                now.splice(at - 1, 0, item.key);
                saveVoiceKeys(now);
            }
            orderMenu(back, item.key);
        }, function () { voiceMenu(back); });
    }

    function addPrefs() {
        window.Lampa.SettingsApi.addComponent({ component: PREFS, name: 'Умный запуск: предпочтения', icon: ICON });
        paramTarget = PREFS;

        param('sp_t_voice', 'title', '', 'Озвучка');
        param('sp_voice_menu', 'button', '', 'Озвучки и студии', 'Отметить и расставить по приоритету', {
            onChange: function () { voiceMenu(controllerName()); }
        });
        param('sp_voice_priority', 'input', VOICES_DEFAULT, 'Свой список', 'Через запятую, первый важнее; можно добавить любую студию', {
            values: '', placeholder: VOICES_DEFAULT
        });
        param('sp_require_voice', 'trigger', false, 'Только с этими озвучками', 'Остальное отбрасывать');

        param('sp_t_quality', 'title', '', 'Качество и источник');
        param('sp_quality', 'select', 'auto', 'Целевое качество', 'Авто — максимум, который тянет скорость', {
            values: QUALITY_LABELS
        });
        param('sp_priority_mode', 'select', 'quality', 'Режим баланса', 'Что важнее: картинка или озвучка', {
            values: MODE_LABELS
        });
        param('sp_source_mode', 'select', sourceMode(), 'Приоритет источника', '', {
            values: SOURCE_LABELS
        });
        param('sp_source_bonus', 'select', String(SOURCE_BONUS_DEFAULT), 'Сила приоритета источника', 'Очки S при равном качестве', {
            values: values([60, 150, 300, 1000], ['Мягкий (60)', 'Обычный (150)', 'Сильный (300)', 'Почти всегда (1000)'])
        });

        param('sp_t_filters', 'title', '', 'Фильтры аудио и видео');
        param('sp_avoid_dts', 'trigger', true, 'Избегать DTS и TrueHD', 'Samsung их не декодирует');
        param('sp_has_wasm_audio', 'trigger', true, 'Установлен WASM-звук', 'DTS и TrueHD почти не штрафуются');
        param('sp_avoid_dv_only', 'trigger', true, 'Избегать DV без HDR10', 'P5 отсеивается, неизвестный DV в резерв (H=1)');
        param('sp_prefer_hevc', 'trigger', true, 'Предпочитать HEVC', '');
        param('sp_avoid_ru_hosts', 'trigger', true, 'Снижать приоритет RU-хостов', 'Домены .ru / .su / .рф идут в резерв (H=1)');
        param('sp_min_seeds', 'select', '0', 'Минимум сидов', '0 — модель сама ставит 1–2 сида в резерв (H=1)', {
            values: values([0, 1, 3, 5, 10, 20], ['По тирам (авто)', '1', '3', '5', '10', '20'])
        });
        param('sp_max_size_gb', 'select', '0', 'Макс. размер фильма', 'Без лимита: решает битрейт и скорость сети', {
            values: values([0, 5, 10, 15, 25, 45, 60, 90],
                ['Без лимита', '5 ГБ', '10 ГБ', '15 ГБ', '25 ГБ', '45 ГБ', '60 ГБ', '90 ГБ'])
        });
        paramTarget = COMPONENT;
    }

    function openPrefs() {
        try {
            window.Lampa.Settings.create(PREFS, {
                onBack: function () { window.Lampa.Settings.create(COMPONENT); }
            });
        } catch (e) {
            log('prefs', e);
            noty('Откройте «Умный запуск: предпочтения» в списке настроек');
        }
    }

    function addSettings() {
        if (!window.Lampa.SettingsApi || !window.Lampa.SettingsApi.addComponent || !window.Lampa.SettingsApi.addParam) return;

        window.Lampa.SettingsApi.addComponent({ component: COMPONENT, name: BUTTON_TITLE, icon: ICON });

        param('sp_prefs_btn', 'button', '', 'Предпочтения / Фильтры', prefsSummary(), {
            onRender: function (item) { item.find('.settings-param__descr').text(prefsSummary()); },
            onChange: openPrefs
        });
        param('sp_t_start', 'title', '', 'Запуск');
        param('sp_enabled', 'trigger', true, 'Кнопка «Умный запуск»', 'Применится при следующем открытии карточки');
        param('sp_confirm', 'trigger', false, 'Подтверждать выбор', 'Топ-4 торрентов; поток Lumio запускается сразу');
        param('sp_autoplay', 'trigger', true, 'Сразу включать фильм', 'Пропускать список файлов, если главный файл один');
        param('sp_auto_retry', 'trigger', true, 'Авто-переход при зависании', 'Если раздача не ответила — пробовать следующую');
        param('sp_start_timeout', 'select', '20', 'Таймаут старта раздачи', 'Через сколько секунд пробовать следующий вариант', {
            values: values([15, 20, 30], ['15 сек', '20 сек', '30 сек'])
        });
        param('sp_online_timeout', 'select', String(ONLINE_TIMEOUT_DEFAULT), 'Таймаут онлайн-потока', 'Если хост Lumio не грузится — переключить и запомнить', {
            values: values([10, 15, 20, 30], ['10 сек', '15 сек', '20 сек', '30 сек'])
        });
        param('sp_check_film_speed', 'trigger', true, 'Проверять скорость самого фильма', 'Сравнивать реальную скорость загрузки с битрейтом и тестом');
        param('sp_speed_check_sec', 'select', String(SPEED_CHECK_SEC_DEFAULT), 'Время проверки скорости фильма', 'Сколько секунд ждать разгона раздачи', {
            values: values([8, 12, 16, 24], ['8 сек', '12 сек', '16 сек', '24 сек'])
        });
        param('sp_speed_tolerance', 'select', String(SPEED_TOLERANCE_DEFAULT), 'Допуск отклонения скорости', 'Насколько ниже нормы можно терпеть', {
            values: values([20, 35, 50], ['Строгий (20%)', 'Обычный (35%)', 'Мягкий (50%)'])
        });
        param('sp_bitrate_ratio', 'select', '80', 'Запас по скорости', 'Доля скорости, доступная битрейту', {
            values: values([40, 50, 60, 70, 80], ['40%', '50%', '60%', '70%', '80%'])
        });
        param('sp_t_net', 'title', '', 'Скорость и поиск');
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
                    window.$('[data-name="sp_speed_test_btn"] .settings-param__descr').text(speedText());
                });
            }
        });

        param('sp_merge_parsers', 'trigger', true, 'Искать по всем зеркалам', 'Объединять ответы зеркал (Авто и 2160p)');
        param('sp_parser_preset', 'select', parserPreset(), 'Набор парсеров', '', {
            values: { all: 'Украинские + основные', ua: 'Украинские', main: 'Основные', custom: 'Свой список' }
        });
        param('sp_parsers', 'input', PARSERS_DEFAULT, 'Свой список Jackett', 'Для набора «Свой список»: через запятую, ключ после |', {
            values: '', placeholder: PARSERS_DEFAULT
        });
        param('sp_health_btn', 'button', '', 'Проверить парсеры', 'Запоминает живые и протокол http/https', {
            onChange: function () {
                noty('Проверяю парсеры…');
                checkHealth(function (alive, total) { noty('Парсеры: отвечают ' + alive + ' из ' + total); });
            }
        });
        param('sp_parser_bridge', 'trigger', false, 'Прокси-мост для мёртвых парсеров', 'Запросы пойдут через чужой сервер');
        param('sp_bridge_url', 'input', BRIDGE_DEFAULT, 'Адрес моста', '{url} или {enc} — адрес запроса', {
            values: '', placeholder: BRIDGE_DEFAULT
        });
        param('sp_proxy_auto', 'trigger', false, 'Авто-смена прокси при зависании', 'Использовать список прокси для онлайн-потоков и парсеров');
        param('sp_retry_strategy', 'select', 'switch_release', 'Стратегия при незагрузке', 'Что делать, если поток не грузится', {
            values: {
                switch_release: 'Переключать раздачи/потоки',
                rotate_proxy: 'Сначала менять прокси, потом раздачи',
                proxy_only: 'Только смена прокси'
            }
        });
        param('sp_proxy_list', 'input', BRIDGE_DEFAULT, 'Список прокси (через запятую)', '{url} или {enc} — целевой адрес', {
            values: '', placeholder: BRIDGE_DEFAULT
        });
        param('sp_parsers_reset', 'button', '', 'Сбросить парсеры', 'Вернуть «Украинские + основные»', {
            onChange: function () {
                sset('sp_parsers', PARSERS_DEFAULT);
                sset('sp_parser_preset', 'all');
                sset('sp_parser_health', {});
                noty('Парсеры сброшены');
                updateSettings();
            }
        });
        param('sp_lumio_host', 'input', LUMIO_DEFAULT_HOST, 'Адрес API Lumio', 'Если плагин Lumio использует другой хост', {
            values: '', placeholder: LUMIO_DEFAULT_HOST
        });
        param('sp_lumio_balancers', 'input', LUMIO_BALANCERS_DEFAULT, 'Балансеры Lumio', 'Порядок опроса через запятую', {
            values: '', placeholder: LUMIO_BALANCERS_DEFAULT
        });
        param('sp_ask_feedback', 'trigger', true, 'Оценка после просмотра', 'Спрашивать о качестве после выхода из плеера (от 30 сек)');
        param('sp_clear_cache', 'button', '', 'Сбросить кэш, хэши, хосты и отзывы', 'Пересчитает выдачу и очистит всю локальную статистику', {
            onChange: function () {
                clearCaches();
                noty('Кэш и чёрный список очищены');
            }
        });
        param('sp_t_ui', 'title', '', 'Интерфейс и сброс');
        param('sp_forget_voices', 'button', '', 'Забыть озвучки сериалов', 'Если запомнилась не та', {
            onChange: function () {
                sset('sp_series_voice', {});
                noty('Озвучки забыты');
            }
        });
        param('sp_hide_cub', 'trigger', true, 'Скрыть CUB Premium', 'Убрать промо-плашки', {
            onChange: function () { setTimeout(applyCss, 0); }
        });
        param('sp_hide_cub_extra', 'input', '', 'Ещё скрывать (CSS-селекторы)', 'Через запятую, если плашка осталась', {
            values: '', placeholder: '.class-name',
            onChange: function () { setTimeout(applyCss, 0); }
        });
        param('sp_lite_css', 'trigger', true, 'Лёгкий режим интерфейса', 'Без blur, теней и анимаций карточек', {
            onChange: function () { setTimeout(applyCss, 0); }
        });
    }

    function backgroundSpeed() {
        var ttl = num('sp_speed_ttl_min', 30);
        if (!bool('sp_enabled', true) || ttl === 0 || num('sp_speed_manual', 0) > 0) return;
        if (busy || (activeSession && !activeSession.opened) || isOffline()) return;
        try {
            var player = window.Lampa.Player;
            if (player && player.opened && player.opened()) return;
            if (window.document.querySelector('.player, .modal .torrent-files, .modal .modal-loading')) return;
        } catch (e) {}
        var cache = cachedSpeed();
        if (speedStale || !cache || Date.now() - cache.time >= ttl * 60000) measureSpeed();
    }

    function backgroundHealth() {
        if (!bool('sp_enabled', true) || busy || isOffline() || sourceMode() === 'lumio_only') return;
        if (Date.now() - num('sp_parser_checked', 0) < HEALTH_REFRESH) return;
        checkHealth();
    }

    function start() {
        var L = window.Lampa;
        if (!L || !L.Storage || !L.Listener) return log('Lampa API недоступен');

        try { migrate(); } catch (e) { log('migrate', e); }
        applyCss();
        try { addSettings(); } catch (e) { log('settings', e); }
        try { if (L.SettingsApi && L.SettingsApi.addComponent) addPrefs(); } catch (e) { paramTarget = COMPONENT; log('prefs', e); }

        L.Listener.follow('full', onFull);
        L.Listener.follow('torrent_file', onTorrentFile);
        watchNetwork();

        try {
            var active = L.Activity.active();
            if (active && active.component === 'full') addButton(active.activity, active.card);
        } catch (e) {}

        setTimeout(backgroundHealth, 8000);
        setTimeout(backgroundSpeed, 20000);
        setInterval(backgroundSpeed, 5 * 60000);

        log('ready', VERSION);
    }

    function explain(title, movie, extra, mbps) {
        var raw = { Title: title, Seeders: 10, MagnetUri: 'magnet:?' }, k;
        for (k in extra || {}) raw[k] = extra[k];
        if (!movie) return parseRelease(raw);
        var ctx = buildContext(movie, (extra && extra.season) || 1);
        var saved = ctx.serial ? getSavedSeriesVoice(movie.id) : null;
        var c = scoreRelease(raw, ctx, readSettings(), mbps || (cachedSpeed() || {}).mbps || FALLBACK_MBPS, getBadHashes(), saved);
        return c.rejected ? { rejected: c.rejected, detail: c.detail } : { key: c.key, why: c.why.join(', '), episodes: c.episodes };
    }

    window.SmartPlayDebug = {
        version: VERSION,
        parse: parseRelease,
        explain: explain,
        countAudio: countAudioAndSubs,
        seasons: parseSeasons,
        episodes: countEpisodes,
        match: matchTitle,
        hash: extractHash,
        dedupe: dedupe,
        context: buildContext,
        settings: readSettings,
        rank: rank,
        compare: compareCandidates,
        search: search,
        run: smartPlay,
        onTorrentFile: onTorrentFile,
        markBadHash: markBadHash,
        getBadHashes: getBadHashes,
        markBadHost: markBadHost,
        getBadHosts: getBadHosts,
        streamHost: streamHost,
        applyProxy: applyProxy,
        proxyList: proxyList,
        currentProxy: currentProxy,
        rotateProxy: rotateProxy,
        voiceQualityScore: voiceQualityScore,
        checkSpeedMatch: checkSpeedMatch,
        recordSourceResult: recordSourceResult,
        getGoodSources: getGoodSources,
        sourceTrustScore: sourceTrustScore,
        recordUserFeedback: recordUserFeedback,
        userFeedbackScore: userFeedbackScore,
        getUserFeedback: getUserFeedback,
        promptFeedback: promptFeedback,
        clearCaches: clearCaches,
        lumioScore: scoreLumioStream,
        lumioRank: lumioRank,
        lumioExtract: lumioExtract,
        lumioSearch: lumioSearch,
        playLumio: playLumio,
        unify: unifyPool,
        needLumio: needLumio,
        parsers: parserList,
        checkHealth: checkHealth,
        dvSupported: dvSupported,
        summary: prefsSummary,
        voiceMenu: voiceMenu,
        speed: measureSpeed,
        state: function () {
            return { busy: busy, session: activeSession, autoplay: autoplay, speedBusy: speedBusy };
        }
    };

    if (window.appready) start();
    else if (window.Lampa && window.Lampa.Listener) {
        window.Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') start();
        });
    } else window.plugin_smart_play_ready = false;
})(typeof window !== 'undefined' ? window : this);