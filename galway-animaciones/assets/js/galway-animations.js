/**
 * Galway Animaciones Inmersivas v2.5.0
 * Escenario Maestro de cortinas apiladas (Home) + páginas dedicadas (Plan Your Trip & About Us)
 */
(function () {
	'use strict';

	var TOP_LIGHT_SELECTOR = '[data-id="29d2969a"], [data-id="7ccbb6a0"], .gw-footer-scene, .g-1a0a9f6, [data-id="28221e0a"], [data-id="f35b2384"], .gw-mainland-light, [data-id="625959c6"]';
	var LIGHT_SURFACE_SELECTOR = TOP_LIGHT_SELECTOR;
	var syncGlobalChrome = null;

	function isElementOnLightSurface(el) {
		if (!el || typeof el.matches !== 'function') {
			return false;
		}
		if (el.matches(LIGHT_SURFACE_SELECTOR)) {
			return true;
		}
		return !!(el.querySelector && el.querySelector('.gw-mainland-light'));
	}

	function isElementorEditor() {
		return (
			document.body.classList.contains('elementor-editor-active') ||
			window.location.search.indexOf('elementor-preview=') !== -1
		);
	}

	function prefersReducedMotion() {
		return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	}

	function prepMobileVideo(v) {
		if (!v) return;
		v.muted = true;
		v.defaultMuted = true;
		v.loop = true;
		v.playsInline = true;
		v.setAttribute('muted', '');
		v.setAttribute('playsinline', '');
		v.setAttribute('webkit-playsinline', '');
	}

	function initMobileVideoUnlock() {
		document.querySelectorAll('video').forEach(function (v) {
			prepMobileVideo(v);
		});
		function tryPlayAutoVideos() {
			document.querySelectorAll('.e-background-video__media, video[autoplay]').forEach(function (v) {
				prepMobileVideo(v);
				if (v.paused) {
					var p = v.play();
					if (p && typeof p.catch === 'function') p.catch(function () { });
				}
			});
		}
		tryPlayAutoVideos();
		window.addEventListener('touchstart', tryPlayAutoVideos, { once: true, passive: true });
	}

	function swapResponsiveImg(el, newUrl) {
		if (!el || !newUrl) return;
		var imgs = [];
		if (el.tagName && el.tagName.toLowerCase() === 'img') {
			imgs.push(el);
		} else if (el.querySelectorAll) {
			el.querySelectorAll('img').forEach(function (i) { imgs.push(i); });
		}
		imgs.forEach(function (img) {
			img.removeAttribute('srcset');
			img.removeAttribute('sizes');
			img.removeAttribute('data-srcset');
			img.loading = 'eager';
			img.src = newUrl;
		});
	}

	function swapResponsiveVideo(videoEl, newUrl, autoStart) {
		if (!videoEl || !newUrl) return;
		videoEl.removeAttribute('poster');
		videoEl.preload = 'auto';
		prepMobileVideo(videoEl);
		var sources = videoEl.querySelectorAll('source');
		if (sources.length) {
			sources.forEach(function (srcEl) {
				srcEl.src = newUrl + '#t=0.001';
			});
		}
		videoEl.src = newUrl + '#t=0.001';
		videoEl.load();
		if (autoStart) {
			var p = videoEl.play();
			if (p && typeof p.catch === 'function') p.catch(function () { });
		}
	}

	function initMobileVerticalMedia() {
		if (window.innerWidth >= 1025 || typeof galwayAnimConfig === 'undefined' || !galwayAnimConfig.mobileMediaBase) {
			return;
		}
		var base = String(galwayAnimConfig.mobileMediaBase).replace(/\/?$/, '/') + '';
		var ver = '2.62.0';

		// Home Hero video vertical (9:16)
		var homeHeroVid = document.querySelector('[data-id="37582863"] video');
		if (homeHeroVid) {
			swapResponsiveVideo(homeHeroVid, base + 'home-hero-vertical.mp4?ver=' + ver, true);
		}

		// Journeys Hero portada vertical (9:16)
		document.querySelectorAll('[data-interaction-id="954726c3"], [data-interaction-id="51a44e51"]').forEach(function (el) {
			swapResponsiveImg(el, base + 'journeys-hero-vertical.webp?ver=' + ver);
		});

		// The Islands Hero aéreo vertical (si existiera) y Bartolomé CTA finale
		document.querySelectorAll('.gw-islands-hero-img').forEach(function (el) {
			swapResponsiveImg(el, base + 'islands-hero-vertical.webp?ver=' + ver);
		});
		document.querySelectorAll('[data-interaction-id="25970770"]').forEach(function (el) {
			swapResponsiveImg(el, base + 'islands-bartolome-vertical.webp?ver=' + ver);
		});

		// The Islands 3 capas volcánicas verticales
		var volcanoImgs = [
			{ sel: '[data-interaction-id="686ea3a4"], [id="667"]', file: 'volcano-1-vertical.webp' },
			{ sel: '[data-interaction-id="7e18b44f"], [id="668"]', file: 'volcano-2-vertical.webp' },
			{ sel: '[data-interaction-id="2c034be4"], [id="669"]', file: 'volcano-3-vertical.webp' }
		];
		var swappedVolcano = 0;
		volcanoImgs.forEach(function (item) {
			var found = document.querySelectorAll(item.sel);
			if (found.length) {
				swappedVolcano++;
				found.forEach(function (el) {
					swapResponsiveImg(el, base + item.file + '?ver=' + ver);
				});
			}
		});
		if (swappedVolcano === 0) {
			var fallbackLayers = document.querySelectorAll('.gw-volcano-layer');
			volcanoImgs.forEach(function (item, idx) {
				if (fallbackLayers[idx]) {
					swapResponsiveImg(fallbackLayers[idx], base + item.file + '?ver=' + ver);
				}
			});
		}

		// Mainland Ecuador Hero Cotopaxi vertical
		document.querySelectorAll('.gw-mainland-hero-img').forEach(function (el) {
			swapResponsiveImg(el, base + 'mainland-hero-cotopaxi-vertical.webp?ver=' + ver);
		});
	}

	function syncMobileViewportHeight() {
		if (window.innerWidth >= 1025) {
			document.documentElement.style.removeProperty('--gw-mob-hero-h');
			return;
		}
		var h = window.innerHeight || document.documentElement.clientHeight || 0;
		if (h > 0) {
			document.documentElement.style.setProperty('--gw-mob-hero-h', h + 'px');
		}
	}

	syncMobileViewportHeight();
	window.addEventListener('resize', syncMobileViewportHeight, { passive: true });
	window.addEventListener('orientationchange', function () {
		setTimeout(syncMobileViewportHeight, 120);
	}, { passive: true });
	if (window.visualViewport && typeof window.visualViewport.addEventListener === 'function') {
		window.visualViewport.addEventListener('resize', syncMobileViewportHeight, { passive: true });
	}

	document.addEventListener('DOMContentLoaded', function () {
		syncMobileViewportHeight();
		if (isElementorEditor()) {
			return;
		}

		var reducedMotion = prefersReducedMotion();
		var lenis = null;
		var isMobileTouchMode = window.innerWidth <= 1024 && ('ontouchstart' in window || navigator.maxTouchPoints > 0);

		// 1. Inicializar Lenis + sincronizar con GSAP ScrollTrigger (en móvil táctil usamos control directo GSAP sin Lenis)
		if (typeof ScrollTrigger !== 'undefined' && typeof ScrollTrigger.config === 'function') {
			ScrollTrigger.config({ ignoreMobileResize: true });
		}
		if (!isMobileTouchMode && typeof Lenis !== 'undefined' && typeof gsap !== 'undefined' && !reducedMotion) {
			gsap.registerPlugin(ScrollTrigger);

			lenis = new Lenis({
				duration: 1.45,
				easing: function (t) {
					return Math.min(1, 1.001 - Math.pow(2, -10 * t));
				},
				smoothWheel: true,
				wheelMultiplier: 0.72
			});

			lenis.on('scroll', ScrollTrigger.update);

			gsap.ticker.add(function (time) {
				lenis.raf(time * 1000);
			});
			gsap.ticker.lagSmoothing(0);
		} else if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
			gsap.registerPlugin(ScrollTrigger);
		}

		var stageInfo = { scenes: [], desktopOffsets: null, masterTrigger: null, activeSceneEl: null, activeIndex: 0, setDotCallback: null, setOceanAudioCallback: null, scrollToScene: null };

		// 1b. Header y barra inferior global con cristal traslúcido al hacer scroll
		initFixedHeader(lenis, function () {
			return stageInfo;
		});

		// 1c. Selector de idioma EN | ES automático con Google Translate invisible
		initLanguageSwitcher();

		// 1d. Contact Us clicable (WhatsApp, Email, Maps) + botón subir al inicio suave
		initInteractiveContacts(lenis);

		// 2. Menú Sánduche Overlay + Panel de vista previa (apertura por hover + deep-links exactos)
		initMenuOverlay(lenis, function () {
			return stageInfo;
		});

		// 3. Envío AJAX del formulario [galway_trip_quiz]
		initTripQuiz();

		// 3b. Mapa SVG interactivo + tarjetas de islas (página THE ISLANDS)
		initIslandsMap();

		// 3c. Video unificado en loop al pasar el mouse sobre las 3 columnas (MAINLAND ECUADOR)
		initMainlandMediaHover();

		// 3d. Reemplazar activos por versión vertical dedicada en móvil (<1025px) y desbloquear video móvil
		initMobileVerticalMedia();
		initMobileVideoUnlock();

		// 3e. Vincular widget o enlace verificado de WeTravel en Traveler Experiences
		initWeTravelWidget();

		if (reducedMotion || typeof gsap === 'undefined') {
			return;
		}

		// 4. Escenario Maestro de cortinas montadas en Home (o animación de página dedicada)
		stageInfo = initMasterStage(lenis, stageInfo);

		// 5. Entorno submarino (burbujas/partículas) + nado sutil del lobo marino
		initOceanScene();

		// 6. Indicador lateral de escenas + navegación estricta de 1 sección por scroll
		initDepthNavigation(lenis, stageInfo);
		initStepScrollController(lenis, stageInfo);
		if (typeof syncGlobalChrome === 'function') {
			syncGlobalChrome();
		}
		var handleHashRoute = function (isInitial) {
			if (!window.location.hash || !stageInfo || typeof stageInfo.scrollToScene !== 'function' || !stageInfo.scenes || !stageInfo.scenes.length) {
				document.documentElement.classList.remove('gw-hash-pending');
				return;
			}
			var targetIdx = resolveSceneIndexByHash(window.location.hash, stageInfo);
			if (targetIdx < 0) {
				document.documentElement.classList.remove('gw-hash-pending');
				return;
			}
			if (isInitial && 'scrollRestoration' in history) {
				history.scrollRestoration = 'manual';
			}
			if (typeof ScrollTrigger !== 'undefined') {
				ScrollTrigger.refresh(true);
			}
			if (lenis && typeof lenis.resize === 'function') {
				lenis.resize();
			}
			stageInfo.scrollToScene(targetIdx, function () {
				document.documentElement.classList.remove('gw-hash-pending');
			}, true);
		};

		if (window.location.hash && stageInfo && typeof stageInfo.scrollToScene === 'function' && stageInfo.scenes && stageInfo.scenes.length) {
			requestAnimationFrame(function () {
				handleHashRoute(true);
			});
			window.addEventListener('load', function () {
				setTimeout(function () {
					if (!stageInfo || !stageInfo.masterTrigger) return;
					var targetIdx = resolveSceneIndexByHash(window.location.hash, stageInfo);
					if (targetIdx < 0) return;
					var st = stageInfo.masterTrigger;
					if (typeof ScrollTrigger !== 'undefined') {
						ScrollTrigger.refresh(true);
					}
					var offsets = stageInfo.desktopOffsets || [];
					var pTarget = offsets[targetIdx] !== undefined ? offsets[targetIdx] : targetIdx / Math.max(1, stageInfo.scenes.length - 1);
					var wantY = Math.round((st.start || 0) + ((st.end || 0) - (st.start || 0)) * pTarget);
					if (Math.abs((window.scrollY || 0) - wantY) > 6) {
						stageInfo.scrollToScene(targetIdx, null, true);
					}
				}, 50);
			}, { once: true });
		} else {
			document.documentElement.classList.remove('gw-hash-pending');
		}

		window.addEventListener('hashchange', function () {
			handleHashRoute(false);
		});

		// 7. Audio ambiental (Superficie / Submarino) con crossfade suave
		initAmbientAudio(stageInfo);
	});

	/**
	 * Hidrata Traveler Experiences con la URL y/o widget oficial de WeTravel configurado en WordPress.
	 */
	function initWeTravelWidget() {
		if (typeof galwayAnimConfig === 'undefined') {
			return;
		}
		var section = document.querySelector('[data-id="29d2969a"]');
		if (!section) {
			return;
		}

		var ctaSelector = '[data-id="541962de"], [data-interaction-id="541962de"], a[href*="wetravel"]';
		var wetravelUrl = (galwayAnimConfig.wetravelUrl || '').trim();
		if (wetravelUrl) {
			var readAllWrap = section.querySelector(ctaSelector);
			var readAllAnchor = readAllWrap ? (readAllWrap.tagName === 'A' ? readAllWrap : readAllWrap.querySelector('a')) : null;
			if (readAllAnchor) {
				readAllAnchor.setAttribute('href', wetravelUrl);
				readAllAnchor.setAttribute('target', '_blank');
				readAllAnchor.setAttribute('rel', 'noopener noreferrer');
			}
		}

		var embedHtml = (galwayAnimConfig.wetravelEmbed || '').trim();
		if (!embedHtml) {
			return;
		}
		if (section.querySelector('.gw-wetravel-widget-wrap')) {
			return;
		}

		var container = section.querySelector('.e-con-inner') || section;
		var wrap = document.createElement('div');
		wrap.className = 'gw-wetravel-widget-wrap notranslate';
		wrap.setAttribute('translate', 'no');
		wrap.innerHTML = embedHtml;

		// Ejecutar scripts embebidos si el snippet de WeTravel incluye <script>
		var scripts = Array.prototype.slice.call(wrap.querySelectorAll('script'));
		scripts.forEach(function (oldScript) {
			var newScript = document.createElement('script');
			Array.prototype.forEach.call(oldScript.attributes, function (attr) {
				newScript.setAttribute(attr.name, attr.value);
			});
			if (oldScript.textContent) {
				newScript.textContent = oldScript.textContent;
			}
			oldScript.parentNode.replaceChild(newScript, oldScript);
		});

		var ctaAnchorNode = container.querySelector(ctaSelector);
		if (ctaAnchorNode && ctaAnchorNode.parentNode === container) {
			container.insertBefore(wrap, ctaAnchorNode);
		} else {
			container.appendChild(wrap);
		}

		// Ocultar el rating estático y las tarjetas mockup cuando el widget real de WeTravel esté montado
		if (/<(iframe|script|div|blockquote)/i.test(embedHtml)) {
			var mockRating = section.querySelector('[data-id="5b9916c2"]');
			if (mockRating) {
				mockRating.style.display = 'none';
			}
			var mockCards = section.querySelector('[data-id="1828abff"]');
			if (mockCards) {
				mockCards.style.display = 'none';
			}
		}
	}

	/**
	 * Sincroniza el Header y Footer Bar globales con efecto cristal traslúcido al hacer scroll.
	 */
	function initFixedHeader(lenis, getStageInfo) {
		var header = document.querySelector('.gw-global-header');
		if (!header) {
			return;
		}

		function syncHeaderState(scrollEvt) {
			var y = (scrollEvt && typeof scrollEvt.scroll === 'number')
				? scrollEvt.scroll
				: (window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0);
			var info = typeof getStageInfo === 'function' ? getStageInfo() : null;
			var scrolled = (info && info.masterTrigger && info.scenes && info.scenes.length)
				? (info.activeSceneEl && info.activeSceneEl !== info.scenes[0]) || y > 220
				: y > 120;
			var topLight = false;
			var vh = window.innerHeight || document.documentElement.clientHeight || 0;
			var vw = window.innerWidth || document.documentElement.clientWidth || 0;

			function hasTopZoneOverlap(selector) {
				var nodes = document.querySelectorAll(selector);
				for (var i = 0; i < nodes.length; i++) {
					var rect = nodes[i].getBoundingClientRect();
					if (rect.height <= 0 || rect.width <= 0) {
						continue;
					}
					if (vw > 0 && (rect.left > vw * 0.65 || rect.right < vw * 0.35)) {
						continue;
					}
					if (rect.top <= 68 && rect.bottom >= 16) {
						return true;
					}
				}
				return false;
			}

			if (info && info.masterTrigger && info.scenes && info.scenes.length) {
				var topCurtain = null;
				for (var si = info.scenes.length - 1; si >= 0; si--) {
					var scNode = info.scenes[si];
					if (!scNode || typeof scNode.getBoundingClientRect !== 'function') {
						continue;
					}
					var sRect = scNode.getBoundingClientRect();
					if (sRect.height <= 0 || sRect.width <= 0) {
						continue;
					}
					if (sRect.top <= 86 && sRect.bottom >= 16) {
						topCurtain = scNode;
						break;
					}
				}
				if (topCurtain) {
					topLight = isElementOnLightSurface(topCurtain);
				} else {
					topLight = hasTopZoneOverlap(TOP_LIGHT_SELECTOR) || !!(info.activeSceneEl && isElementOnLightSurface(info.activeSceneEl));
				}
			} else {
				topLight = hasTopZoneOverlap(TOP_LIGHT_SELECTOR);
			}

			header.classList.toggle('is-scrolled', scrolled);
			header.classList.toggle('is-on-light', topLight);

			var scrollTopBtn = document.getElementById('ast-scroll-top') || document.querySelector('.ast-scroll-top-icon');
			if (scrollTopBtn) {
				var footerNodes = document.querySelectorAll('.gw-footer-scene, .g-1a0a9f6, [data-id="28221e0a"], [data-id="358a160a"], [data-id="19938afc"], [data-id="44f4de14"], [data-id="6b90a410"], [data-id="7386a218"], [data-id="f35b2384"], [data-id="3407f475"]');
				var showTopBtn = false;
				var hasCurtainMaster = !!(info && info.masterTrigger && info.scenes && info.scenes.length > 1);
				if (hasCurtainMaster) {
					var lastScene = info.scenes[info.scenes.length - 1];
					if (lastScene && typeof lastScene.getBoundingClientRect === 'function') {
						var lsRect = lastScene.getBoundingClientRect();
						if (lsRect.height > 0 && lsRect.top <= vh * 0.55 && lsRect.bottom >= vh * 0.25) {
							showTopBtn = true;
						}
					}
				} else {
					for (var j = 0; j < footerNodes.length; j++) {
						var fRect = footerNodes[j].getBoundingClientRect();
						if (fRect.height <= 0 || fRect.width <= 0) {
							continue;
						}
						if (vw > 0 && (fRect.left > vw * 0.65 || fRect.right < vw * 0.35)) {
							continue;
						}
						if (vh > 0 && fRect.top <= vh * 0.72 && fRect.bottom >= vh * 0.25) {
							showTopBtn = true;
							break;
						}
					}
					if (!showTopBtn && vh > 0) {
						var docH = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
						if (y > 300 && (y + vh) >= (docH - vh * 0.45)) {
							showTopBtn = true;
						}
					}
				}
				scrollTopBtn.classList.toggle('gw-scroll-top-visible', showTopBtn);
			}
		}

		syncGlobalChrome = syncHeaderState;
		syncHeaderState();
		window.addEventListener('scroll', function () {
			syncHeaderState();
		}, { passive: true });
		window.addEventListener('touchend', function () {
			setTimeout(syncHeaderState, 140);
			setTimeout(syncHeaderState, 360);
		}, { passive: true });
		window.addEventListener('resize', function () {
			syncHeaderState();
		}, { passive: true });

		if (lenis && typeof lenis.on === 'function') {
			lenis.on('scroll', syncHeaderState);
		}
	}

	function resolveNavKey(rawKey, href, labelText) {
		if (rawKey) {
			return rawKey;
		}
		var h = (href || '').toLowerCase();
		var t = (labelText || '').trim().toUpperCase();
		if (h.indexOf('journeys') !== -1 || t === 'JOURNEYS' || t === 'VIAJES') return 'journeys';
		if (h.indexOf('islands') !== -1 || t === 'THE ISLANDS' || t === 'LAS ISLAS') return 'the-islands';
		if (h.indexOf('mainland') !== -1 || t === 'MAINLAND ECUADOR' || t === 'ECUADOR CONTINENTAL') return 'mainland-ecuador';
		if (h.indexOf('about-us') !== -1 || t === 'ABOUT US' || t === 'NOSOTROS') return 'about-us';
		if (h.indexOf('home-2') !== -1 || t === 'HOME' || t === 'INICIO' || /\/\/[^/]+\/?$/.test(h) || /\/home\/?$/.test(h)) return 'home';
		if (h) {
			try {
				var u = new URL(href, window.location.origin);
				var seg = u.pathname.replace(/^\/|\/$/g, '').toLowerCase();
				if (seg) return seg;
			} catch (e) { }
		}
		return t.toLowerCase().replace(/[^a-z0-9]+/g, '-');
	}

	/**
	 * Selector de idioma EN | ES automático con Google Translate invisible (sin barra superior).
	 */
	function initLanguageSwitcher() {
		var switcher = document.querySelector('.gw-gh-lang') || document.querySelector('.gw-global-header');
		var buttons = document.querySelectorAll('.gw-gh-lang .gw-lang-btn, .gw-global-header .gw-tpl-lang-en, .gw-global-header .gw-tpl-lang-es, .gw-global-header .g-fe6727f, .gw-global-header .g-6ed4dc0');
		if (!switcher || !buttons.length) {
			return;
		}

		if (switcher && typeof switcher.classList !== 'undefined') {
			switcher.classList.add('notranslate');
			switcher.setAttribute('translate', 'no');
		}
		buttons.forEach(function (btn) {
			btn.classList.add('notranslate');
			btn.setAttribute('translate', 'no');
			if (btn.parentElement) {
				btn.parentElement.classList.add('notranslate');
				btn.parentElement.setAttribute('translate', 'no');
			}
			if (!btn.getAttribute('data-gw-lang')) {
				if (btn.classList.contains('gw-tpl-lang-en') || btn.classList.contains('g-fe6727f') || /^\s*en\s*$/i.test(btn.textContent || '')) {
					btn.setAttribute('data-gw-lang', 'en');
				} else if (btn.classList.contains('gw-tpl-lang-es') || btn.classList.contains('g-6ed4dc0') || /^\s*es\s*$/i.test(btn.textContent || '')) {
					btn.setAttribute('data-gw-lang', 'es');
				}
			}
			if (btn.getAttribute('data-gw-lang') === 'en') btn.textContent = 'EN';
			if (btn.getAttribute('data-gw-lang') === 'es') btn.textContent = 'ES';
		});

		// Proteger textos de marca, correos y enlaces contra traducción automática (manteniendo PHONE traducible)
		var noTransSelectors = '[data-id="68d25d5e"], [data-id="a8e8566"], [data-id="fc0b3aa"], [data-id="319b194b"], [data-id="6b8178d1"], a[href^="mailto:"], a[href*="wa.me"], .gw-footer-scene a';
		document.querySelectorAll(noTransSelectors).forEach(function (el) {
			el.classList.add('notranslate');
			el.setAttribute('translate', 'no');
		});

		var gtLoaded = false;

		var navDict = {
			home: { en: 'HOME', es: 'INICIO' },
			journeys: { en: 'JOURNEYS', es: 'VIAJES' },
			'the-islands': { en: 'THE ISLANDS', es: 'LAS ISLAS' },
			'mainland-ecuador': { en: 'MAINLAND ECUADOR', es: 'ECUADOR CONTINENTAL' },
			'about-us': { en: 'ABOUT US', es: 'NOSOTROS' }
		};
		var cardLabelMap = {
			'SEA LIONS': 'LOBOS MARINOS',
			'EXPLORE': 'EXPLORA',
			'DISCOVER': 'DESCUBRE',
			'LEARN': 'APRENDE',
			'LIVEABOARD': 'LIVEABOARD',
			'ON-BOARD': 'A BORDO',
			'ISLAND HOPPING': 'ISLAND<br>HOPPING',
			'SCUBA DIVING': 'BUCEO',
			'DIVING': 'BUCEO',
			'EDUCATION': 'EDUCACIÓN',
			'VOLCANIC ORIGIN': 'ORIGEN VOLCÁNICO',
			'ISLAND EXPLORER': 'EXPLORAR ISLAS',
			'BENEATH THE OCEAN': 'BAJO EL OCÉANO',
			'INTERACTIVE MAP': 'MAPA INTERACTIVO',
			'OUR TEAM': 'NUESTRO EQUIPO',
			'SINCE 2006': 'DESDE 2006'
		};

		function protectMenuDom() {
			var menuEl = document.querySelector('.gw-global-menu');
			if (menuEl) {
				menuEl.classList.add('notranslate');
				menuEl.setAttribute('translate', 'no');
				menuEl.querySelectorAll('.gw-gm-link, .gw-gm-card-title, .gw-tpl-menu-link, .gw-tpl-menu-nav a, .gw-tpl-preview-card p, .g-a462ad2, .g-b317ca5 a, .g-5b90236 p').forEach(function (el) {
					el.classList.add('notranslate');
					el.setAttribute('translate', 'no');
				});
			}
		}

		function applyMenuLabels(lang) {
			protectMenuDom();
			var keyLang = lang === 'es' ? 'es' : 'en';

			document.querySelectorAll('.gw-global-menu .gw-gm-link, .gw-global-menu .gw-tpl-menu-link, .gw-global-menu .gw-tpl-menu-nav a, .gw-global-menu .g-a462ad2, .gw-global-menu .g-b317ca5 a').forEach(function (el) {
				var textTarget = el.querySelector('span') || el;
				if (!el.dataset.gwOrigLabel) {
					el.dataset.gwOrigLabel = (el.getAttribute('data-label-en') || textTarget.textContent || '').trim();
				}
				var key = resolveNavKey(el.getAttribute('data-gw-nav'), el.getAttribute('href'), el.dataset.gwOrigLabel);
				var attrVal = el.getAttribute('data-label-' + keyLang);
				var dictVal = navDict[key] ? navDict[key][keyLang] : '';
				var nextText = keyLang === 'en' ? (attrVal || el.dataset.gwOrigLabel || dictVal) : (dictVal || attrVal || el.dataset.gwOrigLabel);
				if (nextText) {
					textTarget.textContent = nextText;
				}
			});

			document.querySelectorAll('.gw-global-menu .gw-gm-card-title, .gw-global-menu .gw-tpl-preview-card p, .gw-global-menu .g-5b90236 p').forEach(function (el) {
				if (!el.dataset.gwOrigHtml) {
					el.dataset.gwOrigHtml = el.innerHTML;
				}
				var attrVal = el.getAttribute('data-label-' + keyLang);
				if (attrVal) {
					el.innerHTML = attrVal;
					return;
				}
				var plainEn = (el.textContent || '').replace(/\s+/g, ' ').trim().toUpperCase();
				if (!el.dataset.gwOrigPlain) {
					el.dataset.gwOrigPlain = plainEn;
				}
				var mapEs = cardLabelMap[el.dataset.gwOrigPlain];
				if (keyLang === 'es' && mapEs) {
					el.innerHTML = mapEs;
				} else {
					el.innerHTML = el.dataset.gwOrigHtml;
				}
			});

			document.querySelectorAll('.gw-gm-mobile-tab').forEach(function (tabBtn) {
				var tabKey = tabBtn.getAttribute('data-gw-tab');
				if (tabKey && navDict[tabKey]) {
					tabBtn.textContent = navDict[tabKey][keyLang];
				}
			});

			if (typeof window.gwSyncIslandCardLang === 'function') {
				window.gwSyncIslandCardLang(keyLang);
			}
		}

		protectMenuDom();

		function readSavedLang() {
			try {
				var v = window.localStorage.getItem('gw_lang');
				return (v === 'en' || v === 'es') ? v : '';
			} catch (e) {
				return '';
			}
		}

		function writeSavedLang(lang) {
			try {
				window.localStorage.setItem('gw_lang', lang);
			} catch (e) { }
		}

		function getCurrentLang() {
			return readSavedLang() === 'es' ? 'es' : 'en';
		}

		function setGoogTransCookie(lang) {
			var host = window.location.hostname || '';
			var baseDomain = host.replace(/^www\./i, '');
			var pathname = window.location.pathname || '/';
			var rawDomains = ['', host, '.' + host, baseDomain, '.' + baseDomain];
			var domains = [];
			rawDomains.forEach(function (d) {
				if (d !== '.' && domains.indexOf(d) === -1) {
					domains.push(d);
				}
			});

			var trimmedPath = pathname.replace(/\/$/, '') || '/';
			var rawPaths = ['/', pathname, trimmedPath];
			var paths = [];
			rawPaths.forEach(function (p) {
				if (p && paths.indexOf(p) === -1) {
					paths.push(p);
				}
			});

			var exp = 'max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT';
			domains.forEach(function (d) {
				var domPart = d ? '; domain=' + d : '';
				paths.forEach(function (p) {
					document.cookie = 'googtrans=; path=' + p + domPart + '; ' + exp;
					document.cookie = 'googtrans=/en/en; path=' + p + domPart + '; ' + exp;
				});
			});

			if (lang === 'es') {
				document.cookie = 'googtrans=/en/es; path=/; SameSite=Lax';
				if (baseDomain && baseDomain.indexOf('.') !== -1) {
					document.cookie = 'googtrans=/en/es; path=/; domain=.' + baseDomain + '; SameSite=Lax';
				}
			}
		}

		function syncButtons(lang) {
			buttons.forEach(function (btn) {
				btn.classList.toggle('is-active', btn.getAttribute('data-gw-lang') === lang);
			});
			applyMenuLabels(lang);
		}

		function waitForCombo(attemptsLeft, cb) {
			var combo = document.querySelector('select.goog-te-combo');
			if (combo) {
				cb(combo);
				return;
			}
			if (attemptsLeft <= 0) {
				cb(null);
				return;
			}
			setTimeout(function () {
				waitForCombo(attemptsLeft - 1, cb);
			}, 150);
		}

		function loadGoogleTranslate(onReady) {
			if (gtLoaded && window.google && window.google.translate) {
				waitForCombo(20, onReady || function () { });
				return;
			}

			window.gwGoogleTranslateInit = function () {
				if (window.google && window.google.translate && window.google.translate.TranslateElement) {
					new window.google.translate.TranslateElement(
						{
							pageLanguage: 'en',
							includedLanguages: 'en,es',
							autoDisplay: false
						},
						'gw_google_translate_el'
					);
				}
				if (onReady) {
					waitForCombo(20, onReady);
				}
			};

			if (!gtLoaded) {
				gtLoaded = true;
				var s = document.createElement('script');
				s.src = 'https://translate.google.com/translate_a/element.js?cb=gwGoogleTranslateInit';
				s.async = true;
				document.head.appendChild(s);
			}
		}

		if ('MutationObserver' in window) {
			var htmlObserver = new MutationObserver(function () {
				applyMenuLabels(getCurrentLang());
			});
			htmlObserver.observe(document.documentElement, {
				attributes: true,
				attributeFilter: ['class', 'lang']
			});
		}

		document.querySelectorAll('.gw-menu-toggle, .g-22674b6, .gw-tpl-menu-open, .g-6f61ae0').forEach(function (btn) {
			btn.addEventListener('click', function () {
				applyMenuLabels(getCurrentLang());
			});
		});

		var initialLang = getCurrentLang();
		syncButtons(initialLang);
		if (initialLang === 'es') {
			setGoogTransCookie('es');
			loadGoogleTranslate(function () {
				applyMenuLabels('es');
			});
		} else {
			setGoogTransCookie('en');
		}

		buttons.forEach(function (btn) {
			btn.addEventListener('click', function (e) {
				e.preventDefault();
				var targetLang = btn.getAttribute('data-gw-lang');
				if (!targetLang) return;

				var current = getCurrentLang();
				if (targetLang === current) return;

				if (targetLang === 'es') {
					writeSavedLang('es');
					setGoogTransCookie('es');
					syncButtons('es');
					loadGoogleTranslate(function (combo) {
						if (combo) {
							combo.value = 'es';
							combo.dispatchEvent(new Event('change'));
							setTimeout(function () {
								applyMenuLabels('es');
							}, 400);
						} else {
							window.location.reload();
						}
					});
				} else {
					writeSavedLang('en');
					setGoogTransCookie('en');
					var combo = document.querySelector('select.goog-te-combo');
					if (combo) {
						combo.value = 'en';
						combo.dispatchEvent(new Event('change'));
					}
					setGoogTransCookie('en');
					syncButtons('en');
					window.location.reload();
				}
			});
		});
	}

	function shouldOpenInNewTab(href) {
		if (!href) return false;
		var clean = String(href).trim();
		if (!clean || clean.charAt(0) === '#' || /^javascript:/i.test(clean)) return false;
		if (/^(?:mailto:|tel:)/i.test(clean)) return true;
		if (/privacy-policy/i.test(clean)) return true;
		if (/^https?:\/\/(?:www\.)?(?:facebook\.com|fb\.com|instagram\.com|wa\.me|api\.whatsapp\.com|whatsapp\.com|youtube\.com|youtu\.be|tiktok\.com|linkedin\.com|x\.com|twitter\.com|wetravel\.com|darwinfoundation\.org|gse\.com\.ec|google\.com\/maps|maps\.app\.goo\.gl)\b/i.test(clean)) {
			return true;
		}
		if (/^https?:\/\//i.test(clean)) {
			try {
				var targetUrl = new URL(clean, window.location.origin);
				var curHost = (window.location.hostname || '').replace(/^www\./i, '').toLowerCase();
				var tgtHost = (targetUrl.hostname || '').replace(/^www\./i, '').toLowerCase();
				if (tgtHost && curHost && tgtHost !== curHost) {
					return true;
				}
			} catch (e) { }
		}
		return false;
	}

	function enforceNewTabLinks(root) {
		var scope = root && root.querySelectorAll ? root : document;
		scope.querySelectorAll('a[href]').forEach(function (anchor) {
			var href = anchor.getAttribute('href') || '';
			if (shouldOpenInNewTab(href)) {
				anchor.setAttribute('target', '_blank');
				anchor.setAttribute('rel', 'noopener noreferrer');
			}
		});
	}

	/**
	 * Convierte en enlaces clicables los teléfonos (WhatsApp), correo (mailto), dirección (Maps) y Política de Privacidad en Contact Us,
	 * garantiza apertura en nueva pestaña para enlaces externos/de contacto en todas las páginas,
	 * y sincroniza el botón de volver arriba (#ast-scroll-top) con Lenis.
	 */
	function normalizeFooterSocials(scope) {
		var root = scope && scope.querySelectorAll ? scope : document;
		var socialSelectors = '[data-id="3be91a4e"], [data-id="5e09fdac"], [data-id="4f4fa423"], [data-id="5399230c"], [data-id="5bd2b050"], [data-id="7f7b6f6"], [data-id="74af3135"], [data-id="54d508d0"]';
		var canonicalMarkup =
			'<a class="gw-footer-social-link gw-social-fb" href="https://www.facebook.com/galwaygalapagos" target="_blank" rel="noopener noreferrer" aria-label="Galway on Facebook">' +
				'<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 320 512" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="M80 299.3l0 212.7 116 0 0-212.7 86.5 0 18-97.8-104.5 0 0-34.6c0-51.7 20.3-71.5 72.7-71.5 16.3 0 29.4 .4 37 1.2l0-88.7C291.4 4 256.4 0 236.2 0 129.3 0 80 50.5 80 159.4l0 42.1-66 0 0 97.8 66 0z"></path></svg>' +
			'</a>' +
			'<a class="gw-footer-social-link gw-social-ig" href="https://www.instagram.com/galway.galapagos/" target="_blank" rel="noopener noreferrer" aria-label="Galway on Instagram">' +
				'<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 448 512" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="M224.3 141a115 115 0 1 0 -.6 230 115 115 0 1 0 .6-230zm-.6 40.4a74.6 74.6 0 1 1 .6 149.2 74.6 74.6 0 1 1 -.6-149.2zm93.4-45.1a26.8 26.8 0 1 1 53.6 0 26.8 26.8 0 1 1 -53.6 0zm129.7 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM399 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z"></path></svg>' +
			'</a>' +
			'<a class="gw-footer-social-link gw-social-wa" href="https://wa.me/593939005576" target="_blank" rel="noopener noreferrer" aria-label="Galway on WhatsApp">' +
				'<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 448 512" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="M380.9 97.1c-41.9-42-97.7-65.1-157-65.1-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480 117.7 449.1c32.4 17.7 68.9 27 106.1 27l.1 0c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3 18.6-68.1-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1s56.2 81.2 56.1 130.5c0 101.8-84.9 184.6-186.6 184.6zM325.1 300.5c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8s-14.3 18-17.6 21.8c-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7 .9-6.9-.5-9.7s-12.5-30.1-17.1-41.2c-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2s-9.7 1.4-14.8 6.9c-5.1 5.6-19.4 19-19.4 46.3s19.9 53.7 22.6 57.4c2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4s4.6-24.1 3.2-26.4c-1.3-2.5-5-3.9-10.5-6.6z"></path></svg>' +
			'</a>';

		root.querySelectorAll(socialSelectors).forEach(function (box) {
			if (box.dataset.gwSocialsNormalized === '1') return;
			box.innerHTML = canonicalMarkup;
			box.dataset.gwSocialsNormalized = '1';
		});
	}

	function initInteractiveContacts(lenis) {
		normalizeFooterSocials(document);
		enforceNewTabLinks(document);

		var footers = document.querySelectorAll('[data-id="28221e0a"], .elementor-element-28221e0a, [data-id="358a160a"], [data-id="19938afc"], [data-id="44f4de14"], [data-id="6b90a410"], [data-id="7386a218"], [data-id="f35b2384"], [data-id="3407f475"], .gw-footer-scene, .g-1a0a9f6');
		footers.forEach(function (footer) {
			footer.querySelectorAll('p').forEach(function (p) {
				if (p.querySelector('a')) {
					enforceNewTabLinks(p);
				}
				if (p.dataset.gwLinked === '1' || p.querySelector('a')) {
					return;
				}
				var html = p.innerHTML;
				var text = p.textContent || '';

				if (/\+593[\s\d-]+/.test(text)) {
					var newHtml = html.replace(/((?:Cel\.\s*)?\+593[\s\d-]+\d)/i, function (match) {
						var digits = match.replace(/\D/g, '');
						if (digits.length < 11) return match;
						var greeting = 'Hello, I would like information to plan a Galapagos trip.';
						if (/Cristina/i.test(text)) {
							greeting = 'Hello Cristina, I would like information to plan a Galapagos trip.';
						} else if (/Roberta/i.test(text)) {
							greeting = 'Hello Roberta, I would like information to plan a Galapagos trip.';
						}
						var waUrl = 'https://wa.me/' + digits + '?text=' + encodeURIComponent(greeting);
						return '<a class="gw-contact-link notranslate" translate="no" href="' + waUrl + '" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp ' + match.replace(/"/g, '') + '">' + match + '</a>';
					});
					if (newHtml !== html) {
						p.innerHTML = newHtml;
						p.dataset.gwLinked = '1';
					}
					return;
				}

				if (/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text)) {
					var emailHtml = html.replace(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/, function (mail) {
						return '<a class="gw-contact-link notranslate" translate="no" href="mailto:' + mail + '?subject=' + encodeURIComponent('Galapagos Trip Inquiry') + '" target="_blank" rel="noopener noreferrer">' + mail + '</a>';
					});
					if (emailHtml !== html) {
						p.innerHTML = emailHtml;
						p.dataset.gwLinked = '1';
					}
					return;
				}

				if (/PUERTO\s+AYORA/i.test(text)) {
					p.innerHTML = '<a class="gw-contact-link" href="https://www.google.com/maps/search/?api=1&query=Puerto+Ayora,+Santa+Cruz,+Galapagos,+Ecuador" target="_blank" rel="noopener noreferrer">' + html + '</a>';
					p.dataset.gwLinked = '1';
					return;
				}

				if (/PRIVACY\s+POLICY/i.test(text)) {
					var legalHtml = html.replace(/(PRIVACY\s+POLICY)/i, '<a class="gw-contact-link" href="https://www.galway.com.ec/privacy-policy-2/" target="_blank" rel="noopener noreferrer">$1</a>');
					if (legalHtml !== html) {
						p.innerHTML = legalHtml;
						p.dataset.gwLinked = '1';
					}
				}
			});
			enforceNewTabLinks(footer);
		});

		document.addEventListener('click', function (e) {
			var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
			if (!a) return;
			if (shouldOpenInNewTab(a.getAttribute('href') || '')) {
				a.setAttribute('target', '_blank');
				a.setAttribute('rel', 'noopener noreferrer');
			}
		}, true);

		function scrollBackToTop(e) {
			if (e) {
				e.preventDefault();
				e.stopPropagation();
				if (typeof e.stopImmediatePropagation === 'function') {
					e.stopImmediatePropagation();
				}
			}
			var startY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
			if (lenis && typeof lenis.scrollTo === 'function') {
				if (typeof lenis.start === 'function') {
					lenis.start();
				}
				lenis.scrollTo(0, { duration: 1.25, force: true, lock: false });
				setTimeout(function () {
					var curY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
					if (startY > 40 && Math.abs(curY - startY) < 8) {
						window.scrollTo({ top: 0, behavior: 'smooth' });
					}
				}, 180);
			} else {
				window.scrollTo({ top: 0, behavior: 'smooth' });
			}
		}

		document.addEventListener('click', function (e) {
			var topBtn = e.target && e.target.closest ? e.target.closest('#ast-scroll-top, .ast-scroll-top-icon') : null;
			if (!topBtn) return;
			scrollBackToTop(e);
		}, true);

		document.addEventListener('keydown', function (e) {
			if (e.key !== 'Enter' && e.key !== ' ') return;
			var topBtn = e.target && e.target.closest ? e.target.closest('#ast-scroll-top, .ast-scroll-top-icon') : null;
			if (!topBtn) return;
			scrollBackToTop(e);
		}, true);
	}

	function resolveSceneIndexByHash(rawHash, stageInfo) {
		var clean = String(rawHash || '').replace(/^#/, '').trim().toLowerCase();
		if (!clean || !stageInfo || !stageInfo.scenes || !stageInfo.scenes.length) {
			return -1;
		}
		var scenes = stageInfo.scenes;
		if (clean === 'hero' || clean === 'top' || clean === 'team' || clean === 'volcanic-origin') {
			return 0;
		}
		if (clean === 'footer' || clean === 'contact') {
			return scenes.length - 1;
		}
		var aliasMap = {
			iguana: ['1e464eb1'],
			reviews: ['29d2969a'],
			liveaboard: ['2a3800e5', '42aed402'],
			onboard: ['2a3800e5', '42aed402'],
			'on-board': ['2a3800e5', '42aed402'],
			'island-hopping': ['2a3800e5', '6ec73fbe'],
			'scuba-diving': ['37c84bf8', '25de8ec3'],
			diving: ['37c84bf8', '25de8ec3'],
			'land-based': ['37c84bf8', '1855f8f0'],
			combo: ['382081c', '60d0489b'],
			education: ['382081c', '3db8b9f6'],
			'interactive-map': ['81282e0'],
			bartolome: ['bfb07ade'],
			cuenca: ['5c17ec64'],
			quito: ['7ced049d'],
			papallacta: ['2e3e6bcc'],
			amazonia: ['542b00f6'],
			mindo: ['5c209cd1'],
			otavalo: ['3fe9efa2']
		};
		var targetIds = aliasMap[clean] || [clean];
		for (var i = 0; i < scenes.length; i++) {
			var sc = scenes[i];
			var sid = (sc.getAttribute('data-id') || '').toLowerCase();
			if (targetIds.indexOf(sid) !== -1 || sc.id === clean) {
				return i;
			}
			for (var t = 0; t < targetIds.length; t++) {
				var tid = String(targetIds[t] || '').replace(/"/g, '\\"');
				if (tid && sc.querySelector('[data-id="' + tid + '"], [data-interaction-id="' + tid + '"], [id="' + tid + '"]')) {
					return i;
				}
			}
		}
		return -1;
	}

	/**
	 * Controla el Menú Sánduche Overlay unificado (abre por hover en desktop y soporta deep-links por sección).
	 */
	function initMenuOverlay(lenis, getStageInfo) {
		var overlay = document.querySelector('.gw-global-menu') || document.querySelector('.gw-menu-overlay, .g-e1203d2');
		var toggles = document.querySelectorAll('.gw-menu-toggle, .g-22674b6, .gw-tpl-menu-open, .g-6f61ae0');
		var closeBtns = document.querySelectorAll('.gw-menu-close, .g-9e390e4, .gw-tpl-menu-close, .g-6a38baf');

		if (!overlay || !toggles.length) {
			return;
		}

		// Respaldo en cliente para marcar siempre en bold la página actual (compatible con caché)
		var path = (window.location.pathname || '/').toLowerCase();
		var activeKey = '';
		if (path.indexOf('journeys') !== -1) {
			activeKey = 'journeys';
		} else if (path.indexOf('about-us') !== -1) {
			activeKey = 'about-us';
		} else if (path.indexOf('islands') !== -1) {
			activeKey = 'the-islands';
		} else if (path.indexOf('community') !== -1) {
			activeKey = 'community';
		} else if (path.indexOf('mainland') !== -1) {
			activeKey = 'mainland-ecuador';
		} else if (path === '/' || path === '/home-2/' || path === '/home-2' || path === '/home/' || path === '/home') {
			activeKey = 'home';
		}

		var navLinks = overlay.querySelectorAll('.gw-gm-link, .gw-tpl-menu-link, .gw-tpl-menu-nav a, .g-a462ad2, .g-b317ca5 a');
		var previewPanels = overlay.querySelectorAll('.gw-gm-cards, .gw-tpl-preview-group, .g-2d36255');
		var previewWrap = overlay.querySelector('.gw-gm-preview-wrap, .gw-tpl-menu-previews, .g-37ac029');
		var menuStage = overlay.querySelector('.gw-gm-stage') || (previewWrap ? previewWrap.parentElement : null);
		if (menuStage && overlay.classList.contains('gw-is-template')) {
			menuStage.classList.add('gw-gm-tpl-stage');
		}
		var previewHideTimer = null;

		previewPanels.forEach(function (panel, idx) {
			var cards = panel.querySelectorAll('.gw-gm-card, .gw-tpl-preview-card, .g-5b90236');
			panel.setAttribute('data-count', String(cards.length || 1));
			if (!panel.getAttribute('data-gw-preview')) {
				var firstLink = panel.querySelector('a[href]');
				var fallbackNav = navLinks[idx];
				var key = resolveNavKey(
					'',
					firstLink ? firstLink.getAttribute('href') : (fallbackNav ? fallbackNav.getAttribute('href') : ''),
					fallbackNav ? fallbackNav.textContent : ''
				);
				if (key) {
					panel.setAttribute('data-gw-preview', key);
				}
			}
		});

		function clearPreview() {
			overlay.classList.remove('is-preview-open', 'journeys-active');
			previewPanels.forEach(function (panel) {
				panel.classList.remove('is-active');
			});
			navLinks.forEach(function (lnk) {
				lnk.classList.remove('is-previewed');
			});
		}

		function showPreview(navKey) {
			if (window.innerWidth <= 1080) {
				return;
			}
			if (previewHideTimer) {
				clearTimeout(previewHideTimer);
				previewHideTimer = null;
			}
			var foundPanel = false;
			previewPanels.forEach(function (panel) {
				var isMatch = panel.getAttribute('data-gw-preview') === navKey;
				panel.classList.toggle('is-active', isMatch);
				if (isMatch) foundPanel = true;
			});
			navLinks.forEach(function (lnk) {
				lnk.classList.toggle('is-previewed', lnk.getAttribute('data-gw-nav') === navKey);
			});
			overlay.classList.toggle('is-preview-open', foundPanel);
			overlay.classList.toggle('journeys-active', foundPanel);
		}

		function scheduleClearPreview() {
			if (window.innerWidth <= 1080) return;
			if (previewHideTimer) clearTimeout(previewHideTimer);
			previewHideTimer = setTimeout(clearPreview, 140);
		}

		navLinks.forEach(function (link) {
			var navKey = resolveNavKey(link.getAttribute('data-gw-nav'), link.getAttribute('href'), link.textContent);
			link.setAttribute('data-gw-nav', navKey);
			link.classList.toggle('is-active', !!activeKey && navKey === activeKey);
			if (link.getAttribute('href') === '#') {
				link.addEventListener('click', function (e) {
					e.preventDefault();
				});
			}
			link.addEventListener('mouseenter', function () {
				showPreview(navKey);
			});
			link.addEventListener('focus', function () {
				showPreview(navKey);
			});
		});

		if (previewWrap) {
			previewWrap.addEventListener('mouseenter', function () {
				if (previewHideTimer) {
					clearTimeout(previewHideTimer);
					previewHideTimer = null;
				}
			});
		}

		if (menuStage) {
			menuStage.addEventListener('mouseleave', scheduleClearPreview);
		}

		var menuHoverCloseTimer = null;

		function cancelMenuClose() {
			if (menuHoverCloseTimer) {
				clearTimeout(menuHoverCloseTimer);
				menuHoverCloseTimer = null;
			}
		}

		function openMenu(e) {
			if (e) e.preventDefault();
			cancelMenuClose();
			clearPreview();
			overlay.classList.add('is-open');
			overlay.setAttribute('aria-hidden', 'false');
			document.body.classList.add('gw-menu-open');
			if (lenis) lenis.stop();
		}

		function closeMenu(e) {
			if (e) e.preventDefault();
			cancelMenuClose();
			overlay.classList.remove('is-open');
			clearPreview();
			overlay.setAttribute('aria-hidden', 'true');
			document.body.classList.remove('gw-menu-open');
			if (lenis) lenis.start();
		}

		function scheduleMenuClose() {
			if (window.innerWidth < 1025) return;
			cancelMenuClose();
			menuHoverCloseTimer = setTimeout(function () {
				closeMenu();
			}, 260);
		}

		toggles.forEach(function (btn) {
			btn.addEventListener('mouseenter', function () {
				if (window.innerWidth >= 1025) {
					openMenu();
				}
			});
			btn.addEventListener('mouseleave', scheduleMenuClose);
			btn.addEventListener('click', function (e) {
				if (window.innerWidth >= 1025) {
					if (!overlay.classList.contains('is-open')) {
						openMenu(e);
					}
					return;
				}
				if (overlay.classList.contains('is-open')) {
					closeMenu(e);
				} else {
					openMenu(e);
				}
			});
		});

		var navCol = overlay.querySelector('.gw-gm-nav, .gw-tpl-menu-nav, .g-b317ca5');
		if (navCol) {
			navCol.addEventListener('mouseenter', cancelMenuClose);
			navCol.addEventListener('mouseleave', function () {
				scheduleClearPreview();
				scheduleMenuClose();
			});
		}

		if (previewWrap) {
			previewWrap.addEventListener('mouseenter', cancelMenuClose);
			previewWrap.addEventListener('mouseleave', function () {
				scheduleClearPreview();
				scheduleMenuClose();
			});
		}

		overlay.querySelectorAll('a[href]').forEach(function (anchor) {
			anchor.addEventListener('click', function (e) {
				var href = anchor.getAttribute('href') || '';
				if (!href || href === '#') return;
				try {
					var targetUrl = new URL(href, window.location.origin);
					var curPath = (window.location.pathname || '/').replace(/\/$/, '') || '/';
					var tgtPath = (targetUrl.pathname || '/').replace(/\/$/, '') || '/';
					if (curPath === tgtPath) {
						var st = typeof getStageInfo === 'function' ? getStageInfo() : null;
						var sIdx = targetUrl.hash ? resolveSceneIndexByHash(targetUrl.hash, st) : 0;
						if (sIdx >= 0 && st && typeof st.scrollToScene === 'function') {
							e.preventDefault();
							closeMenu();
							if (targetUrl.hash && window.history && window.history.replaceState) {
								window.history.replaceState(null, '', targetUrl.hash);
							} else if (!targetUrl.hash && window.location.hash && window.history && window.history.replaceState) {
								window.history.replaceState(null, '', window.location.pathname + window.location.search);
							}
							setTimeout(function () {
								st.scrollToScene(sIdx, null, true);
							}, 40);
						}
					}
				} catch (err) { }
			});
		});

		closeBtns.forEach(function (btn) {
			btn.addEventListener('click', closeMenu);
		});

		overlay.addEventListener('click', function (e) {
			if (e.target === overlay) {
				closeMenu(e);
			}
		});

		document.addEventListener('keydown', function (e) {
			if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
				closeMenu();
			}
		});
	}

	/**
	 * Orquesta el escenario maestro en Home (4 cortinas) o las páginas dedicadas (Plan Your Trip / About Us).
	 */
	function initMasterStage(lenis, state) {
		var allScenes = gsap.utils.toArray('.gw-scene, .g-ede2985').filter(function (el) {
			return !el.classList.contains('gw-menu-overlay') && !el.classList.contains('g-e1203d2');
		});
		var footerEl = document.querySelector('[data-id="28221e0a"], .elementor-element-28221e0a, .gw-footer-scene, .g-1a0a9f6');

		var ratingTween = null;
		var countTween = null;

		function getJourneySceneParts(scene) {
			return {
				bands: scene ? scene.querySelectorAll('.gw-journey-band, .g-94d1e9f') : [],
				photos: scene ? scene.querySelectorAll('.gw-journey-photo, .g-f3be2a4') : [],
				leftCols: scene ? scene.querySelectorAll('.gw-journey-content > :first-child, .g-04a6590 > :first-child') : [],
				rightItems: scene ? scene.querySelectorAll('.gw-journey-content > :last-child > *, .g-04a6590 > :last-child > *') : []
			};
		}

		function pauseMainlandVideo(slide) {
			if (!slide) return;
			var mediaWrap = slide.querySelector('.gw-mainland-media, .g-1fda889');
			if (mediaWrap) {
				mediaWrap.classList.remove('is-video-active');
			}
			slide.querySelectorAll('.gw-mainland-video video, .g-185fdd9 video, video').forEach(function (v) {
				if (!v.paused) v.pause();
			});
		}

		function resetMainlandSlide(slide) {
			if (!slide) return;
			slide.dataset.gwRevealed = '0';
			pauseMainlandVideo(slide);
			var infoItems = slide.querySelectorAll('.gw-mainland-info > *, .g-6d6b08d > *');
			var strips = slide.querySelectorAll('.gw-mainland-strip, .g-c22df71');
			if (infoItems.length) {
				gsap.killTweensOf(infoItems);
				gsap.set(infoItems, { x: -34, opacity: 0 });
			}
			if (strips.length) {
				gsap.killTweensOf(strips);
				strips.forEach(function (st, idx) {
					gsap.set(st, { y: idx % 2 === 0 ? 54 : -54, scale: 1.07, opacity: 0 });
				});
			}
		}

		function playMainlandSlideReveal(slide) {
			if (!slide) return;
			if (slide.dataset.gwRevealed === '1') return;
			slide.dataset.gwRevealed = '1';
			var infoItems = slide.querySelectorAll('.gw-mainland-info > *, .g-6d6b08d > *');
			var strips = slide.querySelectorAll('.gw-mainland-strip, .g-c22df71');
			if (infoItems.length) {
				gsap.killTweensOf(infoItems);
				gsap.fromTo(
					infoItems,
					{ x: -34, opacity: 0 },
					{ x: 0, opacity: 1, duration: 0.68, stagger: 0.085, ease: 'power3.out', overwrite: 'auto' }
				);
			}
			if (strips.length) {
				gsap.killTweensOf(strips);
				strips.forEach(function (st, idx) {
					gsap.fromTo(
						st,
						{ y: idx % 2 === 0 ? 54 : -54, scale: 1.07, opacity: 0 },
						{
							y: 0,
							scale: 1,
							opacity: 1,
							duration: 0.9,
							delay: idx * 0.11,
							ease: 'power3.out',
							overwrite: 'auto'
						}
					);
				});
			}
		}

		function playMainlandHeroReveal(hero) {
			if (!hero) return;
			var items = hero.querySelectorAll('h1, p');
			if (items.length) {
				gsap.killTweensOf(items);
				gsap.fromTo(
					items,
					{ y: 26, opacity: 0 },
					{ y: 0, opacity: 1, duration: 0.78, stagger: 0.14, ease: 'power3.out', overwrite: 'auto' }
				);
			}
		}

		function resetSceneReveal(scene) {
			if (!scene) return;
			var j = getJourneySceneParts(scene);
			if (j.bands.length) {
				gsap.killTweensOf(j.leftCols);
				gsap.killTweensOf(j.rightItems);
				if (j.leftCols.length) gsap.set(j.leftCols, { x: -24, opacity: 0 });
				if (j.rightItems.length) gsap.set(j.rightItems, { x: 24, opacity: 0 });
				return;
			}

			var sceneId = scene.getAttribute('data-id');
			if (sceneId === '29d2969a' || scene.querySelector('[data-id="6d8a8986"]')) {
				var vIcon = document.querySelector('[data-id="322de734"]');
				if (vIcon) vIcon.classList.remove('gw-verified-pulse');
				return;
			}

			var isFooterScene = scene.classList.contains('gw-footer-curtain') || scene.classList.contains('gw-footer-scene') || scene.classList.contains('g-1a0a9f6');
			if (isFooterScene) {
				var footerChildren = scene.querySelectorAll('.gw-partners-wrap, .gw-partners-wrap > *, .gw-footer-top, .gw-footer-top > *');
				if (footerChildren && footerChildren.length) {
					gsap.killTweensOf(footerChildren);
					gsap.set(footerChildren, { clearProps: 'opacity,transform' });
				}
				return;
			}

			var genTargets = scene.querySelectorAll('[data-id="1b06af4d"] > *, [data-id="244f8fc0"] > *, [data-id="46c917e3"] > *, [data-id="37923d7e"] > *, [data-id="16d5aeb9"], [data-id="4b57cfd2"], [data-id="16f6b2f9"], [data-id="1fcf7a66"], [data-id="12a8952f"] > *, [data-id="6dbe6c00"], [data-interaction-id="6dbe6c00"], [data-id="f6a3acb4"], [data-interaction-id="f6a3acb4"]');
			if (genTargets && genTargets.length) {
				gsap.killTweensOf(genTargets);
				gsap.set(genTargets, { y: 18, opacity: 0 });
			}
		}

		function playSceneReveal(scene) {
			if (!scene) return;
			var j = getJourneySceneParts(scene);
			if (j.bands.length) {
				gsap.killTweensOf(j.photos);
				gsap.killTweensOf(j.leftCols);
				gsap.killTweensOf(j.rightItems);

				if (j.photos.length) {
					gsap.fromTo(
						j.photos,
						{ scale: 1.08 },
						{ scale: 1, duration: 1.15, stagger: 0.1, ease: 'power2.out', overwrite: 'auto' }
					);
				}
				if (j.leftCols.length) {
					gsap.fromTo(
						j.leftCols,
						{ x: -42, opacity: 0 },
						{ x: 0, opacity: 1, duration: 0.72, stagger: 0.1, ease: 'power3.out', overwrite: 'auto' }
					);
				}
				if (j.rightItems.length) {
					gsap.fromTo(
						j.rightItems,
						{ x: 38, opacity: 0 },
						{ x: 0, opacity: 1, duration: 0.68, stagger: 0.08, delay: 0.12, ease: 'power3.out', overwrite: 'auto' }
					);
				}
				return;
			}

			var sceneId = scene.getAttribute('data-id');
			if (sceneId === '29d2969a' || scene.querySelector('[data-id="6d8a8986"]')) {
				triggerReviewsAnimation();
				return;
			}

			if (sceneId === '37582863') {
				var isMobHero = window.innerWidth < 1025;
				var homeHeroEls = scene.querySelectorAll('[data-id="aa45c58"], [data-id="66928e3"]');
				if (homeHeroEls.length) {
					gsap.killTweensOf(homeHeroEls);
					gsap.fromTo(
						homeHeroEls,
						{ y: 18, opacity: 0 },
						{ y: 0, opacity: 1, duration: 0.65, stagger: 0.08, ease: 'power3.out', overwrite: 'auto', clearProps: 'transform' }
					);
				}
				var waBtn = scene.querySelector('[data-id="6e6c0cd3"], [data-interaction-id="6e6c0cd3"]');
				if (waBtn) {
					gsap.killTweensOf(waBtn);
					if (isMobHero) {
						gsap.set(waBtn, { clearProps: 'transform,x,y' });
						gsap.fromTo(waBtn, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out', overwrite: 'auto', clearProps: 'transform' });
					} else {
						gsap.fromTo(
							waBtn,
							{ y: 18, opacity: 0 },
							{ y: 0, opacity: 1, duration: 0.65, delay: 0.14, ease: 'power3.out', overwrite: 'auto', clearProps: 'transform' }
						);
					}
				}
				if (!window.__gwWaReturnBound) {
					window.__gwWaReturnBound = true;
					var resetMobileWaBtn = function () {
						var btn = document.querySelector('[data-id="6e6c0cd3"], [data-interaction-id="6e6c0cd3"]');
						if (!btn) return;
						if (typeof btn.blur === 'function') btn.blur();
						if (window.innerWidth < 1025) {
							btn.style.removeProperty('transform');
							btn.style.removeProperty('top');
						}
					};
					window.addEventListener('pageshow', resetMobileWaBtn);
					document.addEventListener('visibilitychange', function () {
						if (!document.hidden) resetMobileWaBtn();
					});
				}
				return;
			}

			if (sceneId === '893cc79') {
				var jHeroPhotos = scene.querySelectorAll('.gw-journey-photo, .g-f3be2a4');
				var jHeroItems = scene.querySelectorAll('[data-id="46c917e3"] > *, [data-id="37923d7e"] > *');
				if (jHeroPhotos.length) {
					gsap.fromTo(jHeroPhotos, { scale: 1.06 }, { scale: 1, duration: 1.4, ease: 'power2.out', overwrite: 'auto' });
				}
				if (jHeroItems.length) {
					gsap.killTweensOf(jHeroItems);
					gsap.fromTo(jHeroItems, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.68, stagger: 0.09, ease: 'power3.out', overwrite: 'auto' });
				}
				return;
			}

			var isFooter = scene.classList.contains('gw-footer-curtain') || scene.classList.contains('gw-footer-scene') || scene.classList.contains('g-1a0a9f6');
			if (isFooter) {
				var footerEls = scene.querySelectorAll('.gw-partners-wrap, .gw-partners-wrap > *, [data-id="26f39d69"], [data-id="f078c35"], [data-id="ea764d72"], [data-id="5c6c01d6"], [data-id="3285a19d"], [data-id="410a8cd8"], [data-id="641b78b5"]');
				if (footerEls && footerEls.length) {
					gsap.killTweensOf(footerEls);
					gsap.fromTo(
						footerEls,
						{ y: 16, opacity: 0.92 },
						{ y: 0, opacity: 1, duration: 0.55, stagger: 0.06, ease: 'power3.out', overwrite: 'auto', clearProps: 'opacity,transform' }
					);
				}
				return;
			}

			var items = scene.querySelectorAll('[data-id="1b06af4d"] > *, [data-id="244f8fc0"] > *, [data-id="16d5aeb9"], [data-id="4b57cfd2"], [data-id="16f6b2f9"], [data-id="1fcf7a66"], [data-id="12a8952f"] > *, [data-id="6dbe6c00"], [data-interaction-id="6dbe6c00"], [data-id="f6a3acb4"], [data-interaction-id="f6a3acb4"]');
			if (items && items.length) {
				gsap.killTweensOf(items);
				gsap.fromTo(
					items,
					{ y: 24, opacity: 0 },
					{ y: 0, opacity: 1, duration: 0.68, stagger: 0.1, ease: 'power3.out', overwrite: 'auto' }
				);
			}
			if (window.innerWidth < 1025 && scene.scrollTop > 0) {
				scene.scrollTop = 0;
			}
		}

		state = state || {};
		state.scenes = allScenes;

		// Caso A: Páginas dedicadas de 1 sola escena (Plan Your Trip con scroll libre o About Us + Footer cortina)
		if (allScenes.length < 2) {
			var singleOcean = document.querySelector('.gw-ocean-scene, .g-45e7068');
			var singleSeaLion = singleOcean ? singleOcean.querySelector('.gw-sealion-swim, .g-6b29333') : null;
			if (singleSeaLion) {
				var singleWrap = wrapSeaLion(singleSeaLion);
				gsap.fromTo(
					singleWrap,
					{
						x: 90,
						y: -18,
						rotation: -4,
						scale: 0.48,
						opacity: 0.45,
						filter: 'blur(3px) brightness(0.75)'
					},
					{
						x: 0,
						y: 0,
						rotation: 0,
						scale: 1,
						opacity: 1,
						filter: 'blur(0px) brightness(1)',
						duration: 1.5,
						delay: 0.25,
						ease: 'power2.out'
					}
				);
			}

			var singleParallax = document.querySelector('.gw-parallax-bg, .g-f7a815f');
			if (singleParallax) {
				gsap.fromTo(
					singleParallax,
					{ scale: 1.07, yPercent: -2 },
					{ scale: 1, yPercent: 0, duration: 2.2, ease: 'power2.out' }
				);
			}

			if (allScenes[0]) {
				playSceneReveal(allScenes[0]);
			}

			// Plan Your Trip: scroll vertical natural con el mismo Footer unificado al final
			if (singleOcean) {
				state.scenes = [];
				state.desktopOffsets = null;
				state.masterTrigger = null;
				return state;
			}

			if (footerEl && allScenes[0]) {
				var singleStage = document.createElement('div');
				singleStage.className = 'gw-stage';
				allScenes[0].parentNode.insertBefore(singleStage, allScenes[0]);
				singleStage.appendChild(allScenes[0]);
				gsap.set(allScenes[0], { zIndex: 1, yPercent: 0 });

				footerEl.classList.add('gw-footer-curtain');
				singleStage.appendChild(footerEl);
				gsap.set(footerEl, { zIndex: 2, yPercent: 102 });
				resetSceneReveal(footerEl);

				state.scenes = [allScenes[0], footerEl];
				state.desktopOffsets = [0, 1];
				var lastSingleIdx = 0;
				var isAboutUsSingle = !!document.querySelector('[data-id="14b72820"]');
				var singleIsMobile = window.innerWidth < 1025;

				var singleTl = gsap.timeline({
					scrollTrigger: {
						trigger: singleStage,
						start: 'top top',
						end: isAboutUsSingle ? (singleIsMobile ? '+=85%' : '+=95%') : '+=140%',
						pin: true,
						pinSpacing: true,
						scrub: isAboutUsSingle ? (singleIsMobile ? 0.25 : 0.45) : 0.9,
						anticipatePin: 1,
						onScrubComplete: function () {
							if (typeof syncGlobalChrome === 'function') syncGlobalChrome();
						},
						snap: isAboutUsSingle ? {
							snapTo: [0, 1],
							duration: { min: 0.2, max: 0.42 },
							delay: 0.04,
							ease: 'power2.out'
						} : false
					}
				});

				singleTl.eventCallback('onUpdate', function () {
					var tp = singleTl.progress();
					if (tp <= 0.12 && footerEl.dataset.gwNeedsReset === '1') {
						footerEl.dataset.gwNeedsReset = '0';
						resetSceneReveal(footerEl);
					}
					var activeSingle = tp < (isAboutUsSingle ? 0.45 : 0.30) ? 0 : 1;
					if (activeSingle !== lastSingleIdx) {
						lastSingleIdx = activeSingle;
						if (activeSingle === 1) {
							footerEl.dataset.gwNeedsReset = '1';
						}
						playSceneReveal(state.scenes[activeSingle]);
					}
					if (state.setDotCallback) {
						state.setDotCallback(activeSingle);
					}
					if (typeof syncGlobalChrome === 'function') {
						syncGlobalChrome();
						requestAnimationFrame(syncGlobalChrome);
					}
				});

				state.masterTrigger = singleTl.scrollTrigger;
				if (isAboutUsSingle) {
					singleTl.to(footerEl, { yPercent: 0, ease: 'none', duration: 1 }, 0);
				} else {
					singleTl.to({}, { duration: 0.12 }, 0);
					singleTl.to(footerEl, { yPercent: 0, ease: 'none', duration: 0.80 }, 0.12);
					singleTl.to({}, { duration: 0.08 }, 0.92);
				}
			}

			return state;
		}

		var pillarsWrap = document.querySelector('.gw-pillars, .g-4b09dba');
		var pillars = pillarsWrap ? pillarsWrap.querySelectorAll('.gw-pillar, .g-4913cbe') : [];
		var currentPillar = -1;

		// Pausar videos de pilares al inicio (solo los controla el scroll / hover / tap)
		pillars.forEach(function (pillar) {
			var vid = pillar.querySelector('video');
			if (!vid) return;
			prepMobileVideo(vid);
			vid.pause();
		});

		function setActivePillar(index) {
			if (!pillarsWrap || index === currentPillar) return;
			currentPillar = index;

			if (index < 0) {
				pillarsWrap.classList.remove('has-active-pillar');
			} else {
				pillarsWrap.classList.add('has-active-pillar');
			}

			pillars.forEach(function (pillar, i) {
				var vid = pillar.querySelector('video');
				if (i === index) {
					pillar.classList.add('is-active-pillar');
					if (vid) {
						prepMobileVideo(vid);
						vid.preload = 'auto';
						var p = vid.play();
						if (p && typeof p.catch === 'function') p.catch(function () { });
					}
				} else {
					pillar.classList.remove('is-active-pillar');
					if (vid) vid.pause();
				}
			});
		}

		function triggerReviewsAnimation() {
			var ratingEl = document.querySelector('[data-id="6d8a8986"]');
			var ratingTarget = ratingEl ? (ratingEl.querySelector('p') || ratingEl) : null;
			if (ratingTarget) {
				if (ratingTween) ratingTween.kill();
				var ratingCounter = { val: 0 };
				ratingTween = gsap.to(ratingCounter, {
					val: 4.9,
					duration: 1.2,
					ease: 'power2.out',
					onUpdate: function () {
						ratingTarget.textContent = ratingCounter.val.toFixed(1);
					}
				});
			}

			var countEl = document.querySelector('[data-id="189dae41"]');
			var countTarget = countEl ? (countEl.querySelector('p') || countEl) : null;
			if (countTarget) {
				if (countTween) countTween.kill();
				var countCounter = { val: 0 };
				countTween = gsap.to(countCounter, {
					val: 127,
					duration: 1.3,
					ease: 'power2.out',
					onUpdate: function () {
						countTarget.textContent = Math.round(countCounter.val) + ' reviews';
					}
				});
			}

			var stars = document.querySelectorAll('[data-id="55e82289"] > *');
			if (stars.length) {
				gsap.killTweensOf(stars);
				gsap.fromTo(
					stars,
					{ scale: 0, opacity: 0, rotation: -18 },
					{
						scale: 1,
						opacity: 1,
						rotation: 0,
						duration: 0.45,
						stagger: 0.08,
						ease: 'back.out(2.2)',
						overwrite: 'auto'
					}
				);
			}

			var verifiedIcon = document.querySelector('[data-id="322de734"]');
			if (verifiedIcon) {
				gsap.killTweensOf(verifiedIcon);
				verifiedIcon.classList.remove('gw-verified-pulse');
				gsap.fromTo(
					verifiedIcon,
					{ scale: 0, rotation: -25, opacity: 0 },
					{
						scale: 1,
						rotation: 0,
						opacity: 1,
						duration: 0.65,
						delay: 0.35,
						ease: 'back.out(2)',
						overwrite: 'auto',
						onComplete: function () {
							verifiedIcon.classList.add('gw-verified-pulse');
						}
					}
				);
			}

			var reviewCards = document.querySelectorAll('[data-id="5050a2d8"], [data-id="127ea8ca"], [data-id="6100e690"]');
			if (reviewCards.length) {
				gsap.killTweensOf(reviewCards);
				gsap.fromTo(
					reviewCards,
					{ y: 28, opacity: 0 },
					{
						y: 0,
						opacity: 1,
						duration: 0.65,
						stagger: 0.12,
						delay: 0.2,
						ease: 'power3.out',
						overwrite: 'auto'
					}
				);
			}
		}

		// Caso E: Página MAINLAND ECUADOR
		// - Desktop (>=1025px) y Móvil (<1025px): Cortinas verticales apiladas e inmersivas (yPercent) como el resto del sitio
		var mainlandSlides = allScenes.filter(function (sc) {
			return sc.classList.contains('gw-mainland-slide') || sc.classList.contains('g-f11a6ca');
		});
		if (mainlandSlides.length >= 2) {
			var mainlandIsMobile = window.innerWidth < 1025;
			var mStage = document.createElement('div');
			mStage.className = 'gw-stage gw-mainland-stage';
			allScenes[0].parentNode.insertBefore(mStage, allScenes[0]);

			var mCurtains = allScenes.slice();
			allScenes.forEach(function (sc, idx) {
				mStage.appendChild(sc);
				gsap.set(sc, {
					zIndex: idx + 1,
					yPercent: idx === 0 ? 0 : 102
				});
			});

			if (footerEl) {
				footerEl.classList.add('gw-footer-curtain');
				mStage.appendChild(footerEl);
				gsap.set(footerEl, {
					zIndex: allScenes.length + 1,
					yPercent: 102
				});
				mCurtains.push(footerEl);
			}

			if (lenis && lenis.options) {
				lenis.options.wheelMultiplier = 0.45;
				lenis.options.duration = 1.75;
			}

			var mTotal = mCurtains.length;
			var mSegments = [];
			var mCursor = 0.35;

			for (var mi = 1; mi < mTotal; mi++) {
				var msStart = mCursor;
				var msDur = 0.45;
				var mhDur = (mi === mTotal - 1) ? 0.18 : 0.85;
				mSegments.push({
					index: mi,
					el: mCurtains[mi],
					start: msStart,
					end: msStart + msDur
				});
				mCursor += msDur + mhDur;
			}

			var mTotalUnits = mCursor;
			var mOffsets = [0];
			var mEnterThresholds = [0];
			var mResetThresholds = [0];
			mSegments.forEach(function (seg) {
				var segDur = seg.end - seg.start;
				mOffsets.push(seg.index === mTotal - 1 ? 1 : (seg.end + (seg.index === mTotal - 1 ? 0 : 0.14)) / mTotalUnits);
				mEnterThresholds.push((seg.start + segDur * 0.65) / mTotalUnits);
				mResetThresholds.push(seg.start / mTotalUnits);
			});

			mainlandSlides.forEach(function (ms) {
				resetMainlandSlide(ms);
			});
			if (footerEl) {
				resetSceneReveal(footerEl);
			}
			playMainlandHeroReveal(mCurtains[0]);

			state.scenes = mCurtains;
			state.desktopOffsets = mOffsets;

			var lastMainlandIdx = 0;
			var heroBgEl = mCurtains[0] ? mCurtains[0].querySelector('.gw-mainland-hero-img, .g-01e83bf') : null;
			if (heroBgEl) {
				gsap.set(heroBgEl, { scale: 1.02, yPercent: 0 });
			}

			var mTl = gsap.timeline({
				scrollTrigger: {
					trigger: mStage,
					start: 'top top',
					end: function () {
						return '+=' + Math.round((mTotal - 1) * (mainlandIsMobile ? 120 : 140)) + '%';
					},
					pin: true,
					pinSpacing: true,
					scrub: true,
					anticipatePin: 1,
					invalidateOnRefresh: true,
					snap: false
				}
			});

			mTl.eventCallback('onUpdate', function () {
				var tp = mTl.progress();
				var activeIdx = 0;

				for (var k = 1; k < mEnterThresholds.length; k++) {
					if (tp >= mEnterThresholds[k]) {
						activeIdx = k;
					}
				}

				mCurtains.forEach(function (slideEl, idx) {
					if (idx !== activeIdx) {
						pauseMainlandVideo(slideEl);
					}
					if (idx >= 1 && tp <= mResetThresholds[idx] && slideEl.dataset.gwNeedsReset === '1') {
						slideEl.dataset.gwNeedsReset = '0';
						if (slideEl.classList.contains('gw-mainland-slide') || slideEl.classList.contains('g-f11a6ca')) {
							resetMainlandSlide(slideEl);
						} else if (footerEl && slideEl === footerEl) {
							resetSceneReveal(footerEl);
						}
					}
				});

				if (activeIdx !== lastMainlandIdx) {
					lastMainlandIdx = activeIdx;
					var activeSlide = mCurtains[activeIdx];
					if (activeSlide) {
						activeSlide.dataset.gwNeedsReset = '1';
						if (activeSlide.classList.contains('gw-mainland-slide') || activeSlide.classList.contains('g-f11a6ca')) {
							playMainlandSlideReveal(activeSlide);
						} else if (footerEl && activeSlide === footerEl) {
							playSceneReveal(footerEl);
						} else if (activeIdx === 0) {
							playMainlandHeroReveal(activeSlide);
						}
					}
				}

				if (state.setDotCallback) {
					state.setDotCallback(activeIdx);
				}
				if (typeof syncGlobalChrome === 'function') {
					requestAnimationFrame(syncGlobalChrome);
				}
			});

			state.masterTrigger = mTl.scrollTrigger;
			mTl.to({}, { duration: 0.35 }, 0);
			if (heroBgEl && mSegments.length) {
				mTl.to(heroBgEl, {
					scale: 1.09,
					yPercent: -3,
					ease: 'none',
					duration: mSegments[0].end - mSegments[0].start
				}, mSegments[0].start);
			}
			mSegments.forEach(function (seg) {
				mTl.to(seg.el, { yPercent: 0, ease: 'none', duration: seg.end - seg.start }, seg.start);
			});
			var mLastEnd = mSegments.length ? mSegments[mSegments.length - 1].end : 0.35;
			mTl.to({}, { duration: Math.max(0.05, mTotalUnits - mLastEnd) }, mLastEnd);

			return state;
		}

		// Escritorio: envolver escenas + Footer en .gw-stage (cortinas apiladas)
		var stage = document.createElement('div');
		stage.className = 'gw-stage';
		allScenes[0].parentNode.insertBefore(stage, allScenes[0]);

		var curtains = allScenes.slice();
		allScenes.forEach(function (scene, idx) {
			stage.appendChild(scene);
			gsap.set(scene, {
				zIndex: idx + 1,
				yPercent: idx === 0 ? 0 : 102
			});
		});

		if (footerEl) {
			footerEl.classList.add('gw-footer-curtain');
			stage.appendChild(footerEl);
			gsap.set(footerEl, {
				zIndex: allScenes.length + 1,
				yPercent: 102
			});
			curtains.push(footerEl);
		}
		state.scenes = curtains;

		// Caso D: Página THE ISLANDS (Hero Video Volcanes MP4 en loop sincronizado con 3 frases -> Mapa -> Bartolomé CTA -> Footer)
		var volcanoScene = document.querySelector('.gw-volcano-scene, .g-3273024');
		if (volcanoScene) {
			var volcanoLayers = Array.prototype.slice.call(volcanoScene.querySelectorAll('.gw-volcano-layer, .g-83b3b9d'));
			var volcanoSteps = Array.prototype.slice.call(volcanoScene.querySelectorAll('.gw-volcano-step, .g-9aa2a44'));
			var currentLoopStage = 0;
			var loopTimer = null;
			var volcanoVideoEl = null;
			var volcanoVideoUrl = (typeof galwayAnimConfig !== 'undefined' && galwayAnimConfig.islandsVolcanesVideo) ? String(galwayAnimConfig.islandsVolcanesVideo) : '';

			function setVolcanoPhraseStage(stageIdx) {
				var target = ((stageIdx % Math.max(1, volcanoSteps.length)) + volcanoSteps.length) % Math.max(1, volcanoSteps.length);
				if (target === currentLoopStage && volcanoScene.dataset.gwStageInit === '1') {
					return;
				}
				volcanoScene.dataset.gwStageInit = '1';
				currentLoopStage = target;
				volcanoScene.classList.toggle('is-magma-active', currentLoopStage === 1);
				if (!volcanoVideoEl || !volcanoVideoEl.classList.contains('is-ready')) {
					volcanoLayers.forEach(function (el, idx) {
						var isAct = idx === currentLoopStage;
						el.classList.toggle('is-loop-active', isAct);
						gsap.to(el, {
							opacity: isAct ? 1 : 0,
							scale: isAct ? 1.06 : 1,
							duration: 1.05,
							ease: 'power2.inOut',
							overwrite: 'auto'
						});
					});
				}
				volcanoSteps.forEach(function (el, idx) {
					var isAct = idx === currentLoopStage;
					gsap.to(el, {
						opacity: isAct ? 1 : 0,
						y: isAct ? 0 : -16,
						duration: 0.72,
						ease: 'power2.out',
						overwrite: 'auto'
					});
				});
			}

			volcanoLayers.forEach(function (el, idx) {
				gsap.set(el, { opacity: idx === 0 ? 1 : 0, scale: idx === 0 ? 1.02 : 1, y: 0 });
			});
			volcanoSteps.forEach(function (el, idx) {
				gsap.set(el, { opacity: idx === 0 ? 1 : 0, y: idx === 0 ? 0 : 18 });
			});
			setVolcanoPhraseStage(0);

			if (volcanoVideoUrl) {
				volcanoVideoEl = document.createElement('video');
				volcanoVideoEl.className = 'gw-volcano-video';
				volcanoVideoEl.src = volcanoVideoUrl;
				volcanoVideoEl.muted = true;
				volcanoVideoEl.loop = true;
				volcanoVideoEl.autoplay = true;
				volcanoVideoEl.playsInline = true;
				volcanoVideoEl.preload = 'auto';
				prepMobileVideo(volcanoVideoEl);
				volcanoScene.insertBefore(volcanoVideoEl, volcanoScene.firstChild);

				volcanoVideoEl.addEventListener('loadeddata', function () {
					volcanoVideoEl.classList.add('is-ready');
					if (loopTimer) {
						clearInterval(loopTimer);
						loopTimer = null;
					}
					var vp = volcanoVideoEl.play();
					if (vp && typeof vp.catch === 'function') vp.catch(function () { });
				});

				volcanoVideoEl.addEventListener('timeupdate', function () {
					var ct = volcanoVideoEl.currentTime || 0;
					var dur = volcanoVideoEl.duration || 16.9;
					var nextStage = 0;
					if (ct >= 3.4 && ct < 9.0) {
						nextStage = 1;
					} else if (ct >= 9.0 && ct < Math.max(15.2, dur - 1.5)) {
						nextStage = 2;
					} else {
						nextStage = 0;
					}
					setVolcanoPhraseStage(nextStage);
				});

				var tryPlayVolc = volcanoVideoEl.play();
				if (tryPlayVolc && typeof tryPlayVolc.catch === 'function') {
					tryPlayVolc.catch(function () { });
				}
			}

			function startVolcanoLoop() {
				if (volcanoVideoEl && volcanoVideoEl.classList.contains('is-ready')) {
					if (volcanoVideoEl.paused) {
						var vp = volcanoVideoEl.play();
						if (vp && typeof vp.catch === 'function') vp.catch(function () { });
					}
					return;
				}
				if (loopTimer || volcanoLayers.length < 2) return;
				loopTimer = setInterval(function () {
					setVolcanoPhraseStage(currentLoopStage + 1);
				}, 3800);
			}

			function stopVolcanoLoop() {
				if (volcanoVideoEl && !volcanoVideoEl.paused) {
					volcanoVideoEl.pause();
				}
				if (loopTimer) {
					clearInterval(loopTimer);
					loopTimer = null;
				}
			}
			startVolcanoLoop();

			var isTotal = curtains.length;
			var isSegments = [];
			var isCursor = 0.16;
			for (var ii = 1; ii < isTotal; ii++) {
				var isStart = isCursor;
				var isDur = 0.45;
				var isHold = (ii === isTotal - 1) ? 0.08 : 0.45;
				isSegments.push({ index: ii, el: curtains[ii], start: isStart, end: isStart + isDur });
				isCursor += isDur + isHold;
			}
			var isTotalUnits = isCursor;
			var isOffsets = [0];
			var isEnterThresholds = [0];
			var isResetThresholds = [0];
			isSegments.forEach(function (seg) {
				var segDur = seg.end - seg.start;
				isOffsets.push(seg.index === isTotal - 1 ? 1 : (seg.end + 0.04) / isTotalUnits);
				isEnterThresholds.push((seg.start + segDur * 0.65) / isTotalUnits);
				isResetThresholds.push(seg.start / isTotalUnits);
				if (seg.el !== volcanoScene) {
					resetSceneReveal(seg.el);
				}
			});
			state.desktopOffsets = isOffsets;

			var lastIslandsSceneIdx = 0;
			var isTl = gsap.timeline({
				scrollTrigger: {
					trigger: stage,
					start: 'top top',
					end: '+=' + Math.round((isTotal - 1) * 145) + '%',
					pin: true,
					pinSpacing: true,
					scrub: true,
					anticipatePin: 1,
					snap: false
				}
			});

			isTl.eventCallback('onUpdate', function () {
				var tp = isTl.progress();
				var activeScIdx = 0;

				for (var r = 1; r < isResetThresholds.length; r++) {
					if (tp <= isResetThresholds[r] && curtains[r].dataset.gwNeedsReset === '1') {
						curtains[r].dataset.gwNeedsReset = '0';
						resetSceneReveal(curtains[r]);
					}
				}
				for (var k = 1; k < isEnterThresholds.length; k++) {
					if (tp >= isEnterThresholds[k]) {
						activeScIdx = k;
					}
				}

				if (activeScIdx === 0) {
					startVolcanoLoop();
				} else {
					stopVolcanoLoop();
				}

				if (activeScIdx !== lastIslandsSceneIdx) {
					lastIslandsSceneIdx = activeScIdx;
					if (activeScIdx >= 1 && curtains[activeScIdx]) {
						curtains[activeScIdx].dataset.gwNeedsReset = '1';
						playSceneReveal(curtains[activeScIdx]);
					}
				}

				if (state.setDotCallback) {
					state.setDotCallback(activeScIdx);
				}
			});

			state.masterTrigger = isTl.scrollTrigger;
			isTl.to({}, { duration: 0.16 }, 0);
			isSegments.forEach(function (seg) {
				isTl.to(seg.el, { yPercent: 0, ease: 'none', duration: seg.end - seg.start }, seg.start);
			});
			var isLastEnd = isSegments.length ? isSegments[isSegments.length - 1].end : 0.16;
			isTl.to({}, { duration: Math.max(0.05, isTotalUnits - isLastEnd) }, isLastEnd);

			return state;
		}

		// Caso C y B: Escenarios multi-cortina (Journeys con pares 2 en 2 + Footer, y Home 4 escenas: Hero -> Iguana estática -> Reviews -> Footer)
		var isHomeStage = !!document.querySelector('[data-id="37582863"]');
		if (!isHomeStage) {
			var totalCurtains = curtains.length;
			var segments = [];
			var cursor = 0.20;

			for (var cIdx = 1; cIdx < totalCurtains; cIdx++) {
				var sStart = cursor;
				var sDur = 0.45;
				var hDur = (cIdx === totalCurtains - 1) ? 0.08 : 0.45;
				segments.push({
					index: cIdx,
					el: curtains[cIdx],
					start: sStart,
					end: sStart + sDur
				});
				cursor += sDur + hDur;
			}

			var totalUnits = cursor;
			var genOffsets = [0];
			var enterThresholds = [0];
			var resetThresholds = [0];
			segments.forEach(function (seg) {
				var segDur = seg.end - seg.start;
				genOffsets.push(seg.index === totalCurtains - 1 ? 1 : (seg.end + 0.04) / totalUnits);
				enterThresholds.push((seg.start + segDur * 0.65) / totalUnits);
				resetThresholds.push(seg.start / totalUnits);
				resetSceneReveal(seg.el);
			});
			state.desktopOffsets = genOffsets;

			var lastGenIdx = 0;
			playSceneReveal(curtains[0]);

			var genTl = gsap.timeline({
				scrollTrigger: {
					trigger: stage,
					start: 'top top',
					end: '+=' + Math.round((totalCurtains - 1) * 145) + '%',
					pin: true,
					pinSpacing: true,
					scrub: true,
					anticipatePin: 1,
					snap: false
				}
			});

			genTl.eventCallback('onUpdate', function () {
				var tp = genTl.progress();
				var activeIdx = 0;

				for (var r = 1; r < resetThresholds.length; r++) {
					if (tp <= resetThresholds[r] && curtains[r].dataset.gwNeedsReset === '1') {
						curtains[r].dataset.gwNeedsReset = '0';
						resetSceneReveal(curtains[r]);
					}
				}

				for (var k = 1; k < enterThresholds.length; k++) {
					if (tp >= enterThresholds[k]) {
						activeIdx = k;
					}
				}

				if (activeIdx !== lastGenIdx) {
					lastGenIdx = activeIdx;
					if (activeIdx >= 1) {
						curtains[activeIdx].dataset.gwNeedsReset = '1';
					}
					playSceneReveal(curtains[activeIdx]);
				}

				if (state.setDotCallback) {
					state.setDotCallback(activeIdx);
				}
				if (typeof syncGlobalChrome === 'function') {
					requestAnimationFrame(syncGlobalChrome);
				}
			});

			state.masterTrigger = genTl.scrollTrigger;
			genTl.to({}, { duration: 0.20 }, 0);
			segments.forEach(function (seg) {
				genTl.to(seg.el, { yPercent: 0, ease: 'none', duration: seg.end - seg.start }, seg.start);
			});
			genTl.to({}, { duration: Math.max(0.05, totalUnits - (segments.length ? segments[segments.length - 1].end : 0.20)) }, segments.length ? segments[segments.length - 1].end : 0.20);

			return state;
		}

		// Caso B: Escenario Maestro Home (4 cortinas exactas: Hero -> Iguana Amarilla Estática -> Traveler Experiences -> Footer)
		var homeCount = curtains.length;
		var homeSegments = [];
		var homeCursor = 0.16;
		for (var hi = 1; hi < homeCount; hi++) {
			var hsStart = homeCursor;
			var hsDur = 0.45;
			var hhDur = (hi === homeCount - 1) ? 0.08 : 0.45;
			homeSegments.push({ index: hi, el: curtains[hi], start: hsStart, end: hsStart + hsDur });
			homeCursor += hsDur + hhDur;
		}
		var homeUnits = homeCursor;
		var homeOffsets = [0];
		var homeEnterThresh = [0];
		var homeResetThresh = [0];
		homeSegments.forEach(function (seg) {
			var segDur = seg.end - seg.start;
			homeOffsets.push(seg.index === homeCount - 1 ? 1 : (seg.end + 0.04) / homeUnits);
			homeEnterThresh.push((seg.start + segDur * 0.65) / homeUnits);
			homeResetThresh.push(seg.start / homeUnits);
			if (seg.el.getAttribute('data-id') !== '1e464eb1') {
				resetSceneReveal(seg.el);
			}
		});
		state.desktopOffsets = homeOffsets;

		var lastHomeIdx = 0;
		var heroScene = curtains[0];
		var heroVideoEl = heroScene ? heroScene.querySelector('video') : null;
		if (heroScene) {
			playSceneReveal(heroScene);
		}

		var tl = gsap.timeline({
			scrollTrigger: {
				trigger: stage,
				start: 'top top',
				end: '+=' + Math.round((homeCount - 1) * 145) + '%',
				pin: true,
				pinSpacing: true,
				scrub: true,
				anticipatePin: 1,
				snap: false
			}
		});

		tl.eventCallback('onUpdate', function () {
			var tp = tl.progress();

			if (heroVideoEl) {
				heroVideoEl.muted = true;
				heroVideoEl.playsInline = true;
				if (tp < 0.26) {
					if (heroVideoEl.paused) {
						var hp = heroVideoEl.play();
						if (hp && typeof hp.catch === 'function') hp.catch(function () { });
					}
				} else if (!heroVideoEl.paused) {
					heroVideoEl.pause();
				}
			}

			for (var r = 1; r < homeResetThresh.length; r++) {
				var elReset = curtains[r];
				if (elReset && elReset.getAttribute('data-id') !== '1e464eb1' && tp <= homeResetThresh[r] && elReset.dataset.gwNeedsReset === '1') {
					elReset.dataset.gwNeedsReset = '0';
					resetSceneReveal(elReset);
				}
			}

			var homeActiveIdx = 0;
			for (var k = 1; k < homeEnterThresh.length; k++) {
				if (tp >= homeEnterThresh[k]) {
					homeActiveIdx = k;
				}
			}

			if (homeActiveIdx !== lastHomeIdx) {
				lastHomeIdx = homeActiveIdx;
				var activeHomeScene = curtains[homeActiveIdx];
				if (activeHomeScene) {
					if (homeActiveIdx >= 1) {
						activeHomeScene.dataset.gwNeedsReset = '1';
					}
					if (activeHomeScene.getAttribute('data-id') !== '1e464eb1') {
						playSceneReveal(activeHomeScene);
					}
				}
			}

			if (state.setDotCallback) {
				state.setDotCallback(homeActiveIdx);
			}
			if (typeof syncGlobalChrome === 'function') {
				requestAnimationFrame(syncGlobalChrome);
			}
		});

		state.masterTrigger = tl.scrollTrigger;
		tl.to({}, { duration: 0.16 }, 0);
		homeSegments.forEach(function (seg) {
			tl.to(seg.el, { yPercent: 0, ease: 'none', duration: seg.end - seg.start }, seg.start);
		});
		var homeLastEnd = homeSegments.length ? homeSegments[homeSegments.length - 1].end : 0.16;
		tl.to({}, { duration: Math.max(0.05, homeUnits - homeLastEnd) }, homeLastEnd);

		return state;
	}

	/**
	 * Entorno submarino vivo (burbujas/partículas) + nado continuo sutil del lobo marino PNG.
	 */
	function initOceanScene() {
		var oceanScene = document.querySelector('.gw-ocean-scene, .g-45e7068');
		if (!oceanScene) {
			return;
		}

		// 1. Canvas de partículas / burbujas submarinas ligeras
		var canvas = document.createElement('canvas');
		canvas.className = 'gw-ocean-canvas';
		oceanScene.insertBefore(canvas, oceanScene.firstChild);

		var ctx = canvas.getContext('2d');
		var particles = [];
		var animFrame = null;
		var isVisible = false;

		function resizeCanvas() {
			canvas.width = oceanScene.offsetWidth;
			canvas.height = oceanScene.offsetHeight;
		}

		function createParticles() {
			particles = [];
			var count = Math.min(36, Math.floor((canvas.width * canvas.height) / 38000));
			for (var i = 0; i < count; i++) {
				particles.push({
					x: Math.random() * canvas.width,
					y: Math.random() * canvas.height,
					r: Math.random() * 2.6 + 0.8,
					speedY: Math.random() * 0.45 + 0.15,
					drift: (Math.random() - 0.5) * 0.35,
					alpha: Math.random() * 0.45 + 0.15
				});
			}
		}

		function drawParticles() {
			if (!isVisible) return;
			ctx.clearRect(0, 0, canvas.width, canvas.height);

			for (var i = 0; i < particles.length; i++) {
				var p = particles[i];
				p.y -= p.speedY;
				p.x += p.drift + Math.sin(p.y * 0.015) * 0.2;

				if (p.y < -10) {
					p.y = canvas.height + 10;
					p.x = Math.random() * canvas.width;
				}
				if (p.x < -10) p.x = canvas.width + 10;
				if (p.x > canvas.width + 10) p.x = -10;

				ctx.beginPath();
				ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
				ctx.fillStyle = 'rgba(185, 238, 255, ' + p.alpha + ')';
				ctx.fill();
			}

			animFrame = requestAnimationFrame(drawParticles);
		}

		resizeCanvas();
		createParticles();
		window.addEventListener('resize', function () {
			resizeCanvas();
			createParticles();
		});

		if ('IntersectionObserver' in window) {
			var observer = new IntersectionObserver(
				function (entries) {
					entries.forEach(function (entry) {
						isVisible = entry.isIntersecting;
						if (isVisible) {
							if (!animFrame) drawParticles();
						} else if (animFrame) {
							cancelAnimationFrame(animFrame);
							animFrame = null;
						}
					});
				},
				{ threshold: 0.05 }
			);
			observer.observe(oceanScene);
		} else {
			isVisible = true;
			drawParticles();
		}

		// 2. Nado continuo muy sutil en el <img> interior + seguimiento suave al mouse
		var seaLion = oceanScene.querySelector('.gw-sealion-swim, .g-6b29333');
		if (seaLion) {
			wrapSeaLion(seaLion);

			gsap.to(seaLion, {
				y: -8,
				duration: 3.2,
				ease: 'sine.inOut',
				repeat: -1,
				yoyo: true
			});

			gsap.to(seaLion, {
				rotation: 2.2,
				duration: 4.2,
				ease: 'sine.inOut',
				repeat: -1,
				yoyo: true,
				delay: 0.3
			});

			var quickX = gsap.quickTo(seaLion, 'x', { duration: 1.1, ease: 'power2.out' });
			var quickHoverScale = gsap.quickTo(seaLion, 'scale', { duration: 0.6, ease: 'power2.out' });

			oceanScene.addEventListener('mousemove', function (e) {
				var rect = oceanScene.getBoundingClientRect();
				var relX = (e.clientX - rect.left) / rect.width - 0.5;
				quickX(relX * -22);
			});

			seaLion.addEventListener('mouseenter', function () {
				quickHoverScale(1.045);
			});

			seaLion.addEventListener('mouseleave', function () {
				quickHoverScale(1);
			});
		}
	}

	/**
	 * Envuelve el <img> del lobo marino en .gw-sealion-wrap una sola vez para separar entrada y flotación.
	 */
	function wrapSeaLion(el) {
		if (!el) return null;
		if (el.parentElement && el.parentElement.classList.contains('gw-sealion-wrap')) {
			return el.parentElement;
		}
		var wrap = document.createElement('div');
		wrap.className = 'gw-sealion-wrap';
		el.parentNode.insertBefore(wrap, el);
		wrap.appendChild(el);
		return wrap;
	}

	/**
	 * Crea puntos discretos laterales para navegar entre las 4 escenas de Home.
	 */
	function initDepthNavigation(lenis, stageInfo) {
		var scenes = stageInfo && stageInfo.scenes ? stageInfo.scenes : [];
		if (scenes.length < 2) {
			return;
		}

		var nav = document.createElement('nav');
		nav.className = 'gw-depth-nav';
		nav.setAttribute('aria-label', 'Navegación de escenas');

		var dots = [];
		var desktopOffsets = (stageInfo && stageInfo.desktopOffsets) ? stageInfo.desktopOffsets : [0, 0.20, 0.66, 0.86, 1.0];

		function scrollToSceneIndex(index, onDone, immediate) {
			var safeIdx = Math.max(0, Math.min(scenes.length - 1, index));
			if (stageInfo) {
				stageInfo.activeIndex = safeIdx;
			}
			setActiveDot(safeIdx);
			if (stageInfo.masterTrigger) {
				var st = stageInfo.masterTrigger;
				if (lenis && typeof lenis.resize === 'function') {
					lenis.resize();
				}
				var span = (st.end || 0) - (st.start || 0);
				if (span < 10 && typeof ScrollTrigger !== 'undefined') {
					ScrollTrigger.refresh(true);
					span = (st.end || 0) - (st.start || 0);
				}
				var progressTarget = desktopOffsets[safeIdx] !== undefined ? desktopOffsets[safeIdx] : safeIdx / Math.max(1, scenes.length - 1);
				var targetY = Math.round((st.start || 0) + span * progressTarget);
				if (immediate) {
					var prevScrollBeh = document.documentElement.style.scrollBehavior;
					document.documentElement.style.scrollBehavior = 'auto';
					if (st.animation) {
						gsap.killTweensOf(st.animation);
						if (typeof st.animation.progress === 'function') {
							st.animation.progress(progressTarget);
						}
					}
					if (typeof st.scroll === 'function') {
						st.scroll(targetY);
					}
					window.scrollTo(0, targetY);
					if (lenis) {
						if (typeof lenis.stop === 'function') lenis.stop();
						if (typeof lenis.resize === 'function') lenis.resize();
						if (typeof lenis.start === 'function') lenis.start();
						lenis.scrollTo(targetY, { immediate: true, force: true });
						if (typeof lenis.raf === 'function') {
							lenis.raf(performance.now());
						}
					}
					if (typeof ScrollTrigger !== 'undefined') {
						ScrollTrigger.update();
					}
					document.documentElement.style.scrollBehavior = prevScrollBeh;
					if (typeof onDone === 'function') onDone();
					return;
				}
				if (lenis && window.innerWidth > 1024) {
					if (typeof lenis.stop === 'function') lenis.stop();
					if (typeof lenis.resize === 'function') lenis.resize();
					if (typeof lenis.start === 'function') lenis.start();
					lenis.scrollTo(targetY, {
						duration: 0.82,
						lock: true,
						force: true,
						easing: function (t) { return 1 - Math.pow(1 - t, 3); },
						onComplete: function () {
							if (typeof onDone === 'function') onDone();
						}
					});
				} else if (typeof gsap !== 'undefined') {
					var scrollObj = { y: window.scrollY || window.pageYOffset || 0 };
					gsap.killTweensOf(scrollObj);
					if (window._gwStepScrollTween) {
						window._gwStepScrollTween.kill();
					}
					var prevBeh = document.documentElement.style.scrollBehavior;
					document.documentElement.style.scrollBehavior = 'auto';
					window._gwStepScrollTween = gsap.to(scrollObj, {
						y: targetY,
						duration: window.innerWidth <= 1024 ? 0.54 : 0.72,
						ease: 'power2.out',
						onUpdate: function () {
							window.scrollTo(0, scrollObj.y);
							if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.update();
							if (typeof syncGlobalChrome === 'function') syncGlobalChrome();
						},
						onComplete: function () {
							window.scrollTo(0, targetY);
							if (st.animation && typeof st.animation.progress === 'function') {
								st.animation.progress(progressTarget);
							}
							if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.update();
							if (typeof syncGlobalChrome === 'function') syncGlobalChrome();
							document.documentElement.style.scrollBehavior = prevBeh;
							if (typeof onDone === 'function') onDone();
						}
					});
				} else {
					window.scrollTo({ top: targetY, behavior: 'smooth' });
					if (typeof onDone === 'function') setTimeout(onDone, 600);
				}
			} else if (scenes[safeIdx]) {
				if (immediate) {
					window.scrollTo(0, scenes[safeIdx].offsetTop || 0);
					if (typeof onDone === 'function') onDone();
					return;
				}
				if (lenis) {
					lenis.scrollTo(scenes[safeIdx], { duration: 0.9, lock: true, force: true, onComplete: onDone });
				} else {
					scenes[safeIdx].scrollIntoView({ behavior: 'smooth' });
					if (typeof onDone === 'function') setTimeout(onDone, 700);
				}
			} else if (typeof onDone === 'function') {
				onDone();
			}
		}

		scenes.forEach(function (scene, index) {
			var dot = document.createElement('button');
			dot.type = 'button';
			dot.className = 'gw-depth-dot' + (index === 0 ? ' is-active' : '');
			dot.setAttribute('aria-label', 'Ir a escena ' + (index + 1));

			dot.addEventListener('click', function () {
				scrollToSceneIndex(index);
			});

			nav.appendChild(dot);
			dots.push(dot);

			if (!stageInfo.masterTrigger) {
				ScrollTrigger.create({
					trigger: scene,
					start: 'top center',
					end: 'bottom center',
					onEnter: function () { setActiveDot(index); },
					onEnterBack: function () { setActiveDot(index); }
				});
			}
		});

		function setActiveDot(activeIndex) {
			dots.forEach(function (d, i) {
				d.classList.toggle('is-active', i === activeIndex);
			});
			if (stageInfo) {
				stageInfo.activeIndex = activeIndex;
				if (scenes[activeIndex]) {
					stageInfo.activeSceneEl = scenes[activeIndex];
					nav.classList.toggle('is-on-light', isElementOnLightSurface(scenes[activeIndex]));
				}
			}
			if (typeof syncGlobalChrome === 'function') {
				syncGlobalChrome();
			}
		}

		if (stageInfo) {
			stageInfo.activeSceneEl = scenes[0] || null;
			stageInfo.activeIndex = 0;
			stageInfo.setDotCallback = setActiveDot;
			stageInfo.scrollToScene = scrollToSceneIndex;
		}

		document.body.appendChild(nav);
	}

	/**
	 * Garantiza navegación exacta de 1 sección por gesto de rueda, trackpad de laptop (con filtro de inercia), swipe táctil o teclado.
	 */
	function initStepScrollController(lenis, stageInfo) {
		if (!stageInfo || !stageInfo.masterTrigger || !stageInfo.scenes || stageInfo.scenes.length < 2) {
			return;
		}

		var total = stageInfo.scenes.length;
		var isStepping = false;
		var lockUntil = 0;
		var wheelAccum = 0;
		var lastWheelTime = 0;
		var lastAbsDelta = 0;
		var peakBurstDelta = 0;
		var consumedBurst = false;
		var touchStartY = 0;
		var touchStartX = 0;
		var touchTarget = null;
		var touchTriggered = false;
		var touchIsScrollable = false;

		function hasScrollableAncestor(target, deltaY) {
			var el = target && target.nodeType === 1 ? target : (target ? target.parentElement : null);
			while (el && el !== document.body && el !== document.documentElement) {
				var st = window.getComputedStyle(el);
				var ovY = st ? st.overflowY : '';
				if ((ovY === 'auto' || ovY === 'scroll') && el.scrollHeight > el.clientHeight + 12) {
					if (deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 4) return true;
					if (deltaY < 0 && el.scrollTop > 4) return true;
					if (deltaY === 0) return true;
				}
				el = el.parentElement;
			}
			return false;
		}

		function stepBy(dir) {
			var now = Date.now();
			if (isStepping || now < lockUntil) {
				return false;
			}
			var cur = typeof stageInfo.activeIndex === 'number' ? stageInfo.activeIndex : 0;
			var next = Math.max(0, Math.min(total - 1, cur + dir));
			if (next === cur) {
				return false;
			}
			isStepping = true;
			consumedBurst = true;
			var isMob = window.innerWidth <= 1024;
			lockUntil = now + (isMob ? 620 : 980);
			wheelAccum = 0;
			stageInfo.scrollToScene(next, function () {
				isStepping = false;
			});
			setTimeout(function () {
				isStepping = false;
			}, isMob ? 650 : 1000);
			return true;
		}

		window.addEventListener('wheel', function (e) {
			if (document.body.classList.contains('gw-menu-open')) return;
			var rawY = e.deltaY || 0;
			if (e.deltaMode === 1) rawY *= 32;
			else if (e.deltaMode === 2) rawY *= 400;

			if (hasScrollableAncestor(e.target, rawY)) return;

			// Interceptar en fase capture para evitar que Lenis o el navegador disparen doble scroll con el touchpad
			e.preventDefault();
			e.stopImmediatePropagation();

			if (Math.abs(rawY) < 0.5) return;

			var now = Date.now();
			var absD = Math.abs(rawY);
			var gap = now - lastWheelTime;
			lastWheelTime = now;

			// Pausa real entre gestos (>170ms sin eventos): reiniciar ráfaga de trackpad/rueda
			if (gap > 170) {
				consumedBurst = false;
				peakBurstDelta = 0;
				wheelAccum = 0;
			}

			if (absD > peakBurstDelta) {
				peakBurstDelta = absD;
			}

			if (isStepping || now < lockUntil) {
				wheelAccum = 0;
				consumedBurst = true;
				lastAbsDelta = absD;
				return;
			}

			// Suprimir cola de inercia del touchpad de laptop tras un deslizamiento previo
			if (consumedBurst) {
				var isFreshStrongPush = absD > Math.max(46, lastAbsDelta * 1.65) && absD >= 46;
				if (!isFreshStrongPush) {
					lastAbsDelta = absD;
					wheelAccum = 0;
					return;
				}
				consumedBurst = false;
				peakBurstDelta = absD;
				wheelAccum = 0;
			}

			lastAbsDelta = absD;
			wheelAccum += rawY;
			if (Math.abs(wheelAccum) >= 48) {
				stepBy(wheelAccum > 0 ? 1 : -1);
			}
		}, { passive: false, capture: true });

		window.addEventListener('touchstart', function (e) {
			if (!e.touches || !e.touches.length) return;
			touchStartY = e.touches[0].clientY;
			touchStartX = e.touches[0].clientX;
			touchTarget = e.target;
			touchTriggered = false;
		}, { passive: true, capture: true });

		window.addEventListener('touchmove', function (e) {
			if (document.body.classList.contains('gw-menu-open')) return;
			if (!e.touches || !e.touches.length) return;
			var dy = touchStartY - e.touches[0].clientY;
			var dx = touchStartX - e.touches[0].clientX;
			if (hasScrollableAncestor(touchTarget, dy)) return;
			if (Math.abs(dy) > Math.abs(dx) + 2 && Math.abs(dy) > 4) {
				e.preventDefault();
				e.stopImmediatePropagation();
				if (!touchTriggered && Math.abs(dy) >= 28) {
					touchTriggered = true;
					stepBy(dy > 0 ? 1 : -1);
				}
			}
		}, { passive: false, capture: true });

		window.addEventListener('touchend', function (e) {
			if (document.body.classList.contains('gw-menu-open')) return;
			if (touchTriggered || !e.changedTouches || !e.changedTouches.length) return;
			var dy = touchStartY - e.changedTouches[0].clientY;
			var dx = touchStartX - e.changedTouches[0].clientX;
			if (Math.abs(dy) < 28 || Math.abs(dy) <= Math.abs(dx)) return;
			if (hasScrollableAncestor(touchTarget, dy)) return;
			touchTriggered = true;
			stepBy(dy > 0 ? 1 : -1);
		}, { passive: true, capture: true });

		window.addEventListener('keydown', function (e) {
			if (document.body.classList.contains('gw-menu-open')) return;
			var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
			if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
			if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
				e.preventDefault();
				stepBy(1);
			} else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
				e.preventDefault();
				stepBy(-1);
			}
		});
	}

	/**
	 * Reproductor ambiental discreto (Superficie / Submarino).
	 */
	function initAmbientAudio(stageInfo) {
		if (typeof galwayAnimConfig === 'undefined') return;

		var urlSup = galwayAnimConfig.audioSuperficie || '';
		var urlSub = galwayAnimConfig.audioSubmarino || '';
		if (!urlSup && !urlSub) return;

		var maxVol = typeof galwayAnimConfig.audioVolume === 'number' ? galwayAnimConfig.audioVolume : 0.45;
		var audioSup = urlSup ? new Audio(urlSup) : null;
		var audioSub = urlSub ? new Audio(urlSub) : null;

		[audioSup, audioSub].forEach(function (a) {
			if (!a) return;
			a.loop = true;
			a.preload = 'none';
			a.volume = 0;
		});

		var isPlaying = false;
		var inOcean = !!document.querySelector('.gw-ocean-scene, .g-45e7068');

		var btn = document.createElement('button');
		btn.type = 'button';
		btn.className = 'gw-sound-btn';
		btn.setAttribute('aria-label', 'Alternar sonido ambiental');
		btn.innerHTML = '<span class="gw-sound-bars"><span></span><span></span><span></span></span><span class="gw-sound-label">SOUND OFF</span>';
		var labelEl = btn.querySelector('.gw-sound-label');
		document.body.appendChild(btn);

		function fadeAudio(audioEl, targetVol, duration) {
			if (!audioEl) return;
			gsap.killTweensOf(audioEl);
			if (targetVol > 0 && audioEl.paused) {
				var playPromise = audioEl.play();
				if (playPromise && typeof playPromise.catch === 'function') {
					playPromise.catch(function () { });
				}
			}
			gsap.to(audioEl, {
				volume: targetVol,
				duration: duration || 1.1,
				ease: 'power2.out',
				onComplete: function () {
					if (targetVol === 0 && !audioEl.paused) {
						audioEl.pause();
					}
				}
			});
		}

		function syncAudioTracks() {
			if (!isPlaying) {
				fadeAudio(audioSup, 0, 0.5);
				fadeAudio(audioSub, 0, 0.5);
				return;
			}
			if (audioSup && audioSub) {
				fadeAudio(audioSup, inOcean ? 0 : maxVol, 1.2);
				fadeAudio(audioSub, inOcean ? maxVol : 0, 1.2);
			} else if (audioSup) {
				fadeAudio(audioSup, maxVol, 0.9);
			} else if (audioSub) {
				fadeAudio(audioSub, maxVol, 0.9);
			}
		}

		btn.addEventListener('click', function () {
			isPlaying = !isPlaying;
			btn.classList.toggle('is-playing', isPlaying);
			labelEl.textContent = isPlaying ? 'SOUND ON' : 'SOUND OFF';
			syncAudioTracks();
		});
	}

	/**
	 * Controla la transición en hover de las 3 columnas de fotos hacia 1 video único en loop (Mainland Ecuador).
	 */
	function initMainlandMediaHover() {
		var mediaBlocks = document.querySelectorAll('.gw-mainland-media, .g-1fda889');
		if (!mediaBlocks.length) {
			return;
		}

		function deactivateBlock(blk) {
			blk.classList.remove('is-video-active');
			var v = blk.querySelector('video');
			if (v && !v.paused) {
				v.pause();
			}
		}

		function activateBlock(blk) {
			blk.classList.add('is-video-active');
			var v = blk.querySelector('video');
			if (v) {
				prepMobileVideo(v);
				v.preload = 'auto';
				var p = v.play();
				if (p && typeof p.catch === 'function') p.catch(function () { });
			}
		}

		var pendingVideoSlides = ['5c209cd1'];
		var updatedVideoSlides = ['5c17ec64', '7ced049d', '2e3e6bcc', '542b00f6', '3fe9efa2'];

		// Actualizar imágenes de Papallacta Strip 2 y Strip 3 a alta resolución
		if (typeof galwayAnimConfig !== 'undefined') {
			if (galwayAnimConfig.papallacta2Hd) {
				document.querySelectorAll('[data-id="168c41f9"] img, [data-interaction-id="29d4033"]').forEach(function (img) {
					var target = img.tagName === 'IMG' ? img : img.querySelector('img');
					if (target) {
						target.removeAttribute('srcset');
						target.setAttribute('src', galwayAnimConfig.papallacta2Hd);
					}
				});
			}
			if (galwayAnimConfig.papallacta3Hd) {
				document.querySelectorAll('[data-id="6fdc4a85"] img, [data-interaction-id="3f076a02"]').forEach(function (img) {
					var target = img.tagName === 'IMG' ? img : img.querySelector('img');
					if (target) {
						target.removeAttribute('srcset');
						target.setAttribute('src', galwayAnimConfig.papallacta3Hd);
					}
				});
			}
		}

		mediaBlocks.forEach(function (blk) {
			var slide = blk.closest ? blk.closest('[data-id]') : null;
			var slideId = slide ? slide.getAttribute('data-id') : '';
			var vid = blk.querySelector('video');
			if (vid) {
				if (updatedVideoSlides.indexOf(slideId) !== -1) {
					var rawSrc = vid.getAttribute('src') || '';
					if (rawSrc && rawSrc.indexOf('ver=2.62.0') === -1) {
						var cleanSrc = rawSrc.split('?')[0].split('#')[0];
						vid.setAttribute('src', cleanSrc + '?ver=2.62.0#t=0');
					}
					vid.querySelectorAll('source').forEach(function (srcEl) {
						var sUrl = srcEl.getAttribute('src') || '';
						if (sUrl && sUrl.indexOf('ver=2.62.0') === -1) {
							srcEl.setAttribute('src', sUrl.split('?')[0].split('#')[0] + '?ver=2.62.0#t=0');
						}
					});
					if (typeof vid.load === 'function') {
						vid.load();
					}
				}
				prepMobileVideo(vid);
				vid.preload = 'metadata';
				vid.removeAttribute('autoplay');
				vid.pause();
			}

			if (pendingVideoSlides.indexOf(slideId) !== -1) {
				// Mindo pausado hasta recibir nuevo video de cascada natural
				return;
			}

			if (!blk.querySelector('.gw-mainland-hover-badge')) {
				var badge = document.createElement('div');
				badge.className = 'gw-mainland-hover-badge';
				var badgeLabel = window.innerWidth < 1025 ? 'TAP TO WATCH' : 'HOVER TO WATCH';
				badge.innerHTML = '<svg width="11" height="12" viewBox="0 0 11 12" fill="none" aria-hidden="true"><polygon points="1,1 10,6 1,11" fill="currentColor"/></svg><span>' + badgeLabel + '</span>';
				blk.appendChild(badge);
			}

			blk.addEventListener('mouseenter', function () {
				if (window.innerWidth >= 1025) {
					activateBlock(blk);
				}
			});

			blk.addEventListener('mouseleave', function () {
				if (window.innerWidth >= 1025) {
					deactivateBlock(blk);
				}
			});

			blk.addEventListener('click', function () {
				if (window.innerWidth < 1025) {
					var wasActive = blk.classList.contains('is-video-active');
					mediaBlocks.forEach(function (other) {
						if (other !== blk) deactivateBlock(other);
					});
					if (wasActive) {
						deactivateBlock(blk);
					} else {
						activateBlock(blk);
					}
				}
			});
		});
	}

	/**
	 * Hidrata el mapa SVG interactivo de Galápagos y conecta las 18 tarjetas editables en Elementor.
	 */
	function initIslandsMap() {
		var mapScene = document.querySelector('.gw-islands-map-scene, .g-3eb7b65');
		var mapSlot = mapScene ? mapScene.querySelector('.gw-islands-map-slot, .g-63817ea') : null;
		var cardsPanel = mapScene ? mapScene.querySelector('.gw-island-cards-panel, .g-e833a08') : null;
		if (!mapScene || !mapSlot || !cardsPanel) {
			return;
		}

		function slugifyIsland(str) {
			return String(str || '')
				.toLowerCase()
				.normalize('NFD')
				.replace(/[\u0300-\u036f]/g, '')
				.replace(/[^a-z0-9]+/g, '-')
				.replace(/^-|-$/g, '');
		}

		var cardMap = {};
		var cardList = Array.prototype.slice.call(cardsPanel.querySelectorAll('.gw-island-card, .g-5905f80'));

		function escHtml(s) {
			return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
		}

		function detectIslandLang() {
			try {
				if (window.localStorage.getItem('gw_lang') === 'es') return 'es';
			} catch (e) { }
			if (/(?:^|;\s*)googtrans=\/en\/es\b/.test(document.cookie || '') || document.documentElement.classList.contains('translated-ltr')) {
				return 'es';
			}
			return 'en';
		}

		var cardMediaBase = (typeof galwayAnimConfig !== 'undefined' && galwayAnimConfig.islandCardsBase)
			? String(galwayAnimConfig.islandCardsBase).replace(/\/?$/, '/')
			: '/wp-content/plugins/galway-animaciones/assets/img/island-cards/';

		var islandDisplayNames = {
			isabela: 'ISABELA',
			floreana: 'FLOREANA',
			'san-cristobal': 'SAN CRISTÓBAL',
			'santa-cruz': 'SANTA CRUZ'
		};

		var expandableDecks = {
			isabela: [
				{
					num: '1.1',
					imgs: ['1.1_isabela_foto_01_pinguino.webp'],
					en: { title: 'Isabela', body: 'Snorkel in the lava channels of Los Túneles, watch for penguins along the coast or hike to the rim of Sierra Negra.' },
					es: { title: 'Isabela', body: 'Explora los canales de lava de Los Túneles, busca pingüinos en la costa o sube a pie al borde de la caldera de Sierra Negra.' }
				},
				{
					num: '1.2',
					imgs: ['1.2_las_tintoreras_foto_01_atardecer.webp', '1.2_las_tintoreras_foto_02_lobo_marino.webp'],
					en: { title: 'White Tip Shark Islet', body: 'At Las Tintoreras, look for whitetip reef sharks and sea turtles in the water. On the lava trail, watch for marine iguanas, penguins and seabirds.', activity: 'Hiking and snorkeling' },
					es: { title: 'Islote Las Tintoreras', body: 'Busca tiburones de punta blanca y tortugas marinas en el agua. Desde el sendero de lava puedes ver iguanas marinas, pingüinos y aves costeras.', activity: 'Caminata y esnórquel' }
				},
				{
					num: '1.3',
					imgs: ['1.3_los_tuneles_foto_01_ave_marina.webp'],
					en: { title: 'Los Túneles', body: 'Follow the lava arches on foot and look for seabirds on the rocks. In the channels below, you may spot sea turtles, sharks and reef fish.', activity: 'Hiking and snorkeling' },
					es: { title: 'Los Túneles', body: 'Recorre a pie los arcos de lava y busca aves marinas entre las rocas. Bajo el agua puedes encontrar tortugas marinas, tiburones y peces de arrecife.', activity: 'Caminata y esnórquel' }
				},
				{
					num: '1.4',
					imgs: ['1.4_muro_de_las_lagrimas_foto_01_sendero.webp'],
					en: { title: 'Wall of Tears', body: 'The trail leads past mangroves to a stone wall built by prisoners. Watch for giant tortoises along the way and stop at the beach for a snorkel.', activity: 'Hiking or cycling, snorkeling and beach time' },
					es: { title: 'Muro de las Lágrimas', body: 'El sendero pasa junto a los manglares y llega al muro que levantaron los presos. Busca tortugas gigantes en el camino y haz una parada en la playa.', activity: 'Caminata o bicicleta, esnórquel y playa' }
				},
				{
					num: '1.5',
					imgs: ['1.5_sierra_negra_foto_01_caminata.webp', '1.5_sierra_negra_foto_02_caldera.webp'],
					en: { title: 'Sierra Negra Volcano', body: 'Hike to the rim of Sierra Negra for a view across the caldera. Look for birds along the trail and trace the paths of old lava flows.', activity: 'Hiking, birdwatching and geology' },
					es: { title: 'Volcán Sierra Negra', body: 'Sube a pie hasta el borde de la caldera. En el sendero podrás observar aves y distinguir el recorrido de las antiguas coladas de lava.', activity: 'Caminata, observación de aves y geología' }
				}
			],
			floreana: [
				{
					num: '2.1',
					imgs: ['2.1_floreana_foto_01_post_office_bay.webp'],
					en: { title: 'Floreana', body: 'Look for flamingos by the lagoon or visit the pirate caves in the highlands. At sea, choose between snorkeling and sport fishing.' },
					es: { title: 'Floreana', body: 'Busca flamencos en la laguna o visita las cuevas de los piratas en la parte alta. En el mar puedes practicar esnórquel o pesca deportiva.' }
				},
				{
					num: '2.2',
					imgs: ['2.2_flamencos_foto_01_punta_cormorant.webp', '2.2_flamencos_foto_02_flamenco.webp'],
					en: { title: 'Flamingos', body: 'At Punta Cormorant, watch for pink flamingos wading through the lagoon. They dip their curved bills into the mud to find tiny shrimp.' },
					es: { title: 'Flamencos', body: 'En la laguna de Punta Cormorant, observa cómo los flamencos rosados avanzan por el agua y hunden el pico curvo en el lodo para buscar pequeños camarones.' }
				},
				{
					num: '2.3',
					imgs: ['2.3_lobos_marinos_foto_01_playa.webp'],
					en: { title: 'Galápagos sea lions', body: 'On the beach, sea lions nap shoulder to shoulder. Watch from a distance as they wake, shuffle across the sand and slip into the waves.' },
					es: { title: 'Lobos marinos', body: 'Fíjate en los grupos de lobos marinos que descansan juntos en la orilla. Desde lejos, observa cómo pasan de la arena al oleaje.' }
				},
				{
					num: '2.4',
					imgs: ['2.4_tiburones_y_rayas_foto_01_raya.webp'],
					en: { title: 'Sharks and rays', body: 'As you snorkel, scan the sandy bottom for the outline of a ray. Look up into the open water for passing sharks.', activity: 'Snorkeling and sport fishing' },
					es: { title: 'Tiburones y rayas', body: 'Mientras haces esnórquel, busca la silueta de las rayas en el fondo arenoso. Levanta la vista hacia aguas abiertas para ver si pasa algún tiburón.', activity: 'Esnórquel y pesca deportiva' }
				},
				{
					num: '2.5',
					imgs: ['2.5_cuevas_de_piratas_foto_01_floreana.webp'],
					en: { title: 'Pirate caves', body: 'In Floreana’s highlands, a freshwater spring drew sailors to the island. Nearby, the caves at Asilo de la Paz once gave pirates a place to hide.' },
					es: { title: 'Cuevas de los piratas', body: 'En la parte alta de Floreana, una fuente de agua dulce atraía a los navegantes. Cerca de ella, los piratas se escondían en las cuevas de Asilo de la Paz.' }
				}
			],
			'san-cristobal': [
				{
					num: '3.1',
					imgs: ['3.1_san_cristobal_foto_01_leon_dormido.webp'],
					en: { title: 'San Cristóbal', body: 'Kicker Rock rises from the sea in two sheer towers. Snorkel between them on the 360° tour or follow the coastal trails near Puerto Baquerizo Moreno.' },
					es: { title: 'San Cristóbal', body: 'Dos grandes rocas emergen del mar en León Dormido. Haz esnórquel entre ellas en el tour 360° o recorre los senderos cercanos a Puerto Baquerizo Moreno.' }
				},
				{
					num: '3.2',
					imgs: ['3.2_tour_360_foto_01_cerro_brujo.webp'],
					en: {
						title: '360° tour',
						label: 'Naturalist',
						rows: [
							['Kicker Rock', 'Snorkel with a chance to see sharks, sea turtles and reef fish.'],
							['Brujo Hill', 'See the rock formations from a boat.'],
							['Sardina Bay', 'Hike and snorkel. Look for sea lions, seabirds and marine iguanas.'],
							['Pitt Point', 'Watch for red-footed boobies and other seabirds on a boat trip with sport fishing.'],
							['Rosa Blanca Bay', 'Hike and snorkel. Look for whitetip sharks, sea lions and marine iguanas.']
						]
					},
					es: {
						title: 'Tour 360°',
						label: 'Naturalista',
						rows: [
							['León Dormido', 'Haz esnórquel y busca tiburones, tortugas marinas y peces de arrecife.'],
							['Cerro Brujo', 'Observa las formaciones rocosas desde la embarcación.'],
							['Bahía Sardina', 'Caminata y esnórquel para ver lobos marinos, aves e iguanas marinas.'],
							['Punta Pitt', 'Paseo en bote y pesca deportiva. Busca piqueros de patas rojas y otras aves marinas.'],
							['Bahía Rosa Blanca', 'Caminata y esnórquel para ver tiburones de punta blanca, lobos e iguanas marinas.']
						]
					}
				},
				{
					num: '3.3',
					imgs: ['3.3_excursiones_naturalistas_foto_01_punta_pitt.webp', '3.3_excursiones_naturalistas_foto_02_espanola.webp'],
					en: {
						title: 'Naturalist excursions',
						rows: [
							['Punta Pitt', 'Watch for seabirds and marine iguanas along the trail.'],
							['Española', 'Look for Galápagos albatrosses, sea lions and marine iguanas.']
						],
						activity: 'Hiking and snorkeling at both sites'
					},
					es: {
						title: 'Excursiones naturalistas',
						rows: [
							['Punta Pitt', 'Busca aves marinas e iguanas marinas en el sendero.'],
							['Española', 'Observa albatros de Galápagos, lobos marinos e iguanas marinas.']
						],
						activity: 'Caminata y esnórquel en ambos destinos'
					}
				},
				{
					num: '3.4',
					imgs: ['3.4_puerto_baquerizo_moreno_foto_01_la_loberia.webp'],
					en: {
						title: 'Puerto Baquerizo Moreno',
						label: 'Nearby',
						rows: [
							['La Lobería', 'Look for sea lions and sea turtles. Hike, snorkel, surf or spend time on the beach.'],
							['Frigate Bird Hill & Punta Carola Beach', 'Hike through the palo santo forest, snorkel or surf. Watch for sea lions and reef fish.']
						]
					},
					es: {
						title: 'Puerto Baquerizo Moreno',
						label: 'Alrededores',
						rows: [
							['La Lobería', 'Busca lobos marinos y tortugas marinas. Camina, haz esnórquel, surfea o descansa en la playa.'],
							['Cerro Tijeretas y playa Punta Carola', 'Camina por el bosque de palo santo, haz esnórquel o surfea. Busca lobos marinos y peces de arrecife.']
						]
					}
				},
				{
					num: '3.5',
					imgs: ['3.5_buceo_san_cristobal_foto_01_leon_dormido.webp', '3.5_buceo_san_cristobal_foto_02_tiburon.webp'],
					en: {
						title: 'Scuba diving',
						body: 'A narrow channel separates the two walls of Kicker Rock. For another dive trip from San Cristóbal, explore the waters off Española.',
						sites: ['Kicker Rock', 'Española', 'Tijeretas', 'Karahua']
					},
					es: {
						title: 'Buceo',
						body: 'Un canal estrecho separa las dos paredes de León Dormido. Otra opción de buceo desde San Cristóbal es explorar las aguas de Española.',
						sites: ['León Dormido', 'Española', 'Tijeretas', 'Karahua']
					}
				},
				{
					num: '3.6',
					imgs: ['3.6_punta_pucuna_foto_01_playa_y_lava.webp', '3.6_punta_pucuna_foto_02_pelicano.webp'],
					en: {
						title: 'Punta Pucuna',
						body: 'Hike among formations shaped by two types of lava. Watch for seabirds along the shore, then spend the rest of the day on the beach.',
						activity: 'Hiking, birdwatching and beach time'
					},
					es: {
						title: 'Punta Pucuna',
						body: 'Camina entre formaciones de dos tipos de lava, observa las aves de la costa y disfruta de un día de playa.',
						activity: 'Caminata, avistamiento de aves y playa'
					}
				}
			],
			'santa-cruz': [
				{
					num: '4.1',
					imgs: ['4.1_santa_cruz_foto_01_tortuga_gigante.webp'],
					en: { title: 'Santa Cruz', body: 'Watch giant tortoises in the highlands, walk through lava tubes or paddle across Tortuga Bay. Puerto Ayora is also a base for trips to nearby islands.' },
					es: { title: 'Santa Cruz', body: 'Observa las tortugas gigantes en la parte alta, recorre túneles de lava o navega en kayak por Tortuga Bay. Desde Puerto Ayora también puedes visitar otras islas.' }
				},
				{
					num: '4.2',
					imgs: ['4.2_excursiones_naturalistas_foto_01_bartolome.webp', '4.2_excursiones_naturalistas_foto_02_plaza_sur.webp'],
					en: {
						title: 'Naturalist day trips',
						rows: [
							['Bartolomé & Sullivan Bay, Santiago', 'Explore volcanic formations and look for penguins.'],
							['North Seymour & Las Bachas, Santa Cruz', 'Watch seabirds and spend time on the beach.'],
							['Santa Fe', 'Look for land iguanas and sea lions.'],
							['South Plaza & Punta Carrión', 'Watch for seabirds, land iguanas and sea lions.']
						],
						activity: 'Hiking and snorkeling on all four trips'
					},
					es: {
						title: 'Excursiones naturalistas',
						rows: [
							['Bartolomé y bahía Sullivan, Santiago', 'Explora las formaciones volcánicas y busca pingüinos.'],
							['Seymour Norte y Las Bachas, Santa Cruz', 'Observa aves marinas y disfruta de la playa.'],
							['Santa Fe', 'Busca iguanas terrestres y lobos marinos.'],
							['Plaza Sur y Punta Carrión', 'Observa aves marinas, iguanas terrestres y lobos marinos.']
						],
						activity: 'Caminata y esnórquel en las cuatro excursiones'
					}
				},
				{
					num: '4.3',
					imgs: ['4.3_safari_marino_foto_01_santa_fe.webp'],
					en: {
						title: 'Sea safari',
						rows: [
							['Pinzón & La Fe', 'Watch for marine iguanas, sea lions, reef sharks and dolphins.'],
							['Santa Fe & Playa Escondida', 'Look for reef fish, sea lions and sharks, then spend time on the beach.']
						],
						activity: 'Snorkeling and sport fishing on both trips'
					},
					es: {
						title: 'Safari marino',
						rows: [
							['Pinzón y La Fe', 'Busca iguanas marinas, lobos marinos, tiburones de arrecife y delfines.'],
							['Santa Fe y Playa Escondida', 'Observa peces de arrecife, lobos marinos y tiburones. Disfruta también de la playa.']
						],
						activity: 'Esnórquel y pesca deportiva en ambas salidas'
					}
				},
				{
					num: '4.4',
					imgs: ['4.4_buceo_santa_cruz_foto_01_daphne_mayor.webp'],
					en: {
						title: 'Scuba diving',
						body: 'Choose a dive site for a trip from Santa Cruz.',
						sites: ['North Seymour', 'Mosquera', 'Daphne', 'Plazas', 'Gordon Rocks', 'Bartolomé', 'Floreana']
					},
					es: {
						title: 'Buceo',
						body: 'Elige un sitio de buceo para tu salida desde Santa Cruz.',
						sites: ['Seymour Norte', 'Mosquera', 'Daphne', 'Plazas', 'Gordon Rocks', 'Bartolomé', 'Floreana']
					}
				},
				{
					num: '4.5',
					imgs: ['4.5_puerto_ayora_foto_01_tortuga_bay.webp'],
					en: {
						title: 'Puerto Ayora',
						label: 'Nearby',
						rows: [
							['Santa Cruz Highlands', 'Hike to see giant tortoises and explore lava tubes.'],
							['Tortuga Bay Beach', 'Hike, kayak or relax on the beach. Look for sea turtles, rays and marine iguanas.'],
							['El Garrapatero Beach', 'Watch seabirds from a kayak or relax on the beach.']
						]
					},
					es: {
						title: 'Puerto Ayora',
						label: 'Alrededores',
						rows: [
							['Parte alta de Santa Cruz', 'Recorre los senderos para observar tortugas gigantes y explorar túneles de lava.'],
							['Playa Tortuga Bay', 'Camina, pasea en kayak y disfruta de la playa. Busca tortugas marinas, rayas e iguanas marinas.'],
							['Playa El Garrapatero', 'Observa aves marinas desde el kayak o descansa en la playa.']
						]
					}
				}
			]
		};

		var deckSyncCallbacks = [];
		window.gwSyncIslandCardLang = function (nextLang) {
			deckSyncCallbacks.forEach(function (fn) { fn(nextLang); });
		};

		function attachExpandableSlides(card, slug) {
			var slides = expandableDecks[slug];
			if (!slides || !slides.length || card.dataset.gwCarouselReady === '1') return;
			card.dataset.gwCarouselReady = '1';
			card.classList.add('gw-island-deck-card', 'notranslate');
			card.setAttribute('translate', 'no');

			card.innerHTML =
				'<div class="gw-island-media-slot"></div>' +
				'<p class="gw-island-kicker"></p>' +
				'<h3 class="gw-island-deck-title"></h3>' +
				'<div class="gw-island-rich-body"></div>' +
				'<div class="gw-island-card-slider">' +
				'<div class="gw-island-card-controls">' +
				'<div class="gw-island-slide-dots"></div>' +
				'<div class="gw-island-slide-nav">' +
				'<span class="gw-island-slide-count notranslate" translate="no">1 / ' + slides.length + '</span>' +
				'<button type="button" class="gw-island-arrow-btn gw-island-prev" aria-label="Previous highlight">&#8592;</button>' +
				'<button type="button" class="gw-island-arrow-btn gw-island-next" aria-label="Next highlight">&#8594;</button>' +
				'</div>' +
				'</div>' +
				'</div>';

			var mediaSlot = card.querySelector('.gw-island-media-slot');
			var kickerEl = card.querySelector('.gw-island-kicker');
			var titleEl = card.querySelector('.gw-island-deck-title');
			var richBody = card.querySelector('.gw-island-rich-body');
			var dotsWrap = card.querySelector('.gw-island-slide-dots');
			var countEl = card.querySelector('.gw-island-slide-count');
			var prevBtn = card.querySelector('.gw-island-prev');
			var nextBtn = card.querySelector('.gw-island-next');

			var activeSlideIdx = 0;
			var currentLang = detectIslandLang();
			var sDots = slides.map(function (_, idx) {
				var d = document.createElement('span');
				d.className = 'gw-island-slide-dot' + (idx === 0 ? ' is-active' : '');
				dotsWrap.appendChild(d);
				return d;
			});

			function renderSlide(idx, langOverride) {
				activeSlideIdx = (idx + slides.length) % slides.length;
				if (langOverride === 'en' || langOverride === 'es') {
					currentLang = langOverride;
				} else {
					currentLang = detectIslandLang();
				}
				var item = slides[activeSlideIdx];
				var copy = item[currentLang] || item.en;
				var islandLabel = islandDisplayNames[slug] || slug.toUpperCase();

				mediaSlot.classList.toggle('gw-is-duo', item.imgs.length > 1);
				mediaSlot.innerHTML = item.imgs.map(function (fname) {
					return '<img src="' + escHtml(cardMediaBase + fname + '?ver=2.62.0') + '" alt="' + escHtml(copy.title) + '" loading="lazy">';
				}).join('');

				if (activeSlideIdx === 0) {
					kickerEl.textContent = item.num + '  |  GALÁPAGOS';
				} else {
					var prefix = currentLang === 'es' ? 'DESTACADO ' : 'HIGHLIGHT ';
					kickerEl.textContent = prefix + item.num + '  |  ' + islandLabel + (copy.label ? '  ·  ' + copy.label.toUpperCase() : '');
				}
				titleEl.textContent = copy.title || '';

				var bodyParts = [];
				if (copy.body) {
					bodyParts.push('<p class="gw-island-body-copy">' + escHtml(copy.body) + '</p>');
				}
				if (copy.rows && copy.rows.length) {
					bodyParts.push('<div class="gw-island-rows">' + copy.rows.map(function (row, ri) {
						var numStr = ri < 9 ? '0' + (ri + 1) : String(ri + 1);
						return '<div class="gw-island-row"><span class="gw-row-num">' + numStr + '</span><div class="gw-row-text"><strong>' + escHtml(row[0]) + '</strong><span>' + escHtml(row[1]) + '</span></div></div>';
					}).join('') + '</div>');
				}
				if (copy.sites && copy.sites.length) {
					bodyParts.push('<div class="gw-island-sites">' + copy.sites.map(function (site) {
						return '<span class="gw-island-site">' + escHtml(site) + '</span>';
					}).join('') + '</div>');
				}
				if (copy.activity) {
					bodyParts.push('<p class="gw-island-activity">&#8212; ' + escHtml(copy.activity) + '</p>');
				}
				richBody.innerHTML = bodyParts.join('');
				richBody.scrollTop = 0;

				countEl.textContent = (activeSlideIdx + 1) + ' / ' + slides.length;
				sDots.forEach(function (dot, di) {
					dot.classList.toggle('is-active', di === activeSlideIdx);
				});
			}

			card.gwResetIslandSlide = function () {
				renderSlide(0);
			};

			deckSyncCallbacks.push(function (nextLang) {
				renderSlide(activeSlideIdx, nextLang);
			});

			prevBtn.addEventListener('click', function (e) {
				e.stopPropagation();
				renderSlide(activeSlideIdx - 1);
			});
			nextBtn.addEventListener('click', function (e) {
				e.stopPropagation();
				renderSlide(activeSlideIdx + 1);
			});
			renderSlide(0);
		}

		cardList.forEach(function (card) {
			var slug = '';
			card.classList.forEach(function (cls) {
				if (cls.indexOf('island-card-') === 0) {
					slug = cls.replace('island-card-', '');
				}
			});
			if (!slug) {
				var heading = card.querySelector('h1, h2, h3, h4, h5, h6');
				if (heading) {
					slug = slugifyIsland(heading.textContent);
				}
			}
			if (slug) {
				card.dataset.gwIsland = slug;
				cardMap[slug] = card;
				attachExpandableSlides(card, slug);
			}
		});

		var closeBtn = cardsPanel.querySelector('.gw-island-card-close');
		if (!closeBtn) {
			closeBtn = document.createElement('button');
			closeBtn.type = 'button';
			closeBtn.className = 'gw-island-card-close notranslate';
			closeBtn.setAttribute('translate', 'no');
			closeBtn.setAttribute('aria-label', 'Close island card');
			closeBtn.innerHTML = '&times;';
			cardsPanel.insertBefore(closeBtn, cardsPanel.firstChild);
		}

		var selectedSlug = '';

		function clearSelection() {
			selectedSlug = '';
			mapScene.classList.remove('has-selected-island');
			mapSlot.querySelectorAll('.gw-map-island.is-selected').forEach(function (g) {
				g.classList.remove('is-selected');
			});
			cardList.forEach(function (c) {
				c.classList.remove('is-active');
			});
			if (window.innerWidth <= 1024 && typeof mapScene.scrollTo === 'function') {
				mapScene.scrollTo({ top: 0, behavior: 'smooth' });
			}
		}

		function selectIsland(slug) {
			if (!slug) return;
			if (selectedSlug === slug) {
				clearSelection();
				return;
			}
			selectedSlug = slug;
			mapScene.classList.add('has-selected-island');
			mapSlot.querySelectorAll('.gw-map-island').forEach(function (g) {
				g.classList.toggle('is-selected', g.getAttribute('data-island') === slug);
			});
			var activeCard = null;
			cardList.forEach(function (c) {
				var match = c.dataset.gwIsland === slug;
				c.classList.toggle('is-active', match);
				if (match) {
					activeCard = c;
					if (typeof c.gwResetIslandSlide === 'function') {
						c.gwResetIslandSlide();
					}
				}
			});
			if (activeCard && window.innerWidth <= 1024) {
				setTimeout(function () {
					if (typeof mapScene.scrollTo === 'function') {
						mapScene.scrollTo({ top: Math.max(0, cardsPanel.offsetTop - 96), behavior: 'smooth' });
					}
				}, 180);
			}
		}

		closeBtn.addEventListener('click', function (e) {
			e.preventDefault();
			e.stopPropagation();
			clearSelection();
		});

		document.addEventListener('keydown', function (e) {
			if (e.key === 'Escape' && selectedSlug) {
				clearSelection();
			}
		});

		function bindSvgHandlers() {
			var groups = mapSlot.querySelectorAll('.gw-map-island[data-island]');
			groups.forEach(function (grp) {
				var slug = grp.getAttribute('data-island');
				grp.addEventListener('click', function (e) {
					e.stopPropagation();
					selectIsland(slug);
				});
				grp.addEventListener('keydown', function (e) {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault();
						selectIsland(slug);
					}
				});
			});
		}

		function injectSvg(markup) {
			if (!markup || markup.indexOf('<svg') === -1) return;
			mapSlot.innerHTML = markup;
			bindSvgHandlers();
		}

		if (typeof galwayAnimConfig !== 'undefined' && galwayAnimConfig.islandsMapSvg) {
			injectSvg(galwayAnimConfig.islandsMapSvg);
		} else if (typeof galwayAnimConfig !== 'undefined' && galwayAnimConfig.islandsSvgUrl) {
			fetch(galwayAnimConfig.islandsSvgUrl)
				.then(function (r) { return r.text(); })
				.then(injectSvg)
				.catch(function () { });
		}
	}

	/**
	 * Controla el cuestionario de 3 pasos [galway_trip_quiz] (condicionales, buscador de país y envío AJAX).
	 */
	function initTripQuiz() {
		var wrap = document.querySelector('.gw-quiz-wrap');
		var form = wrap ? wrap.querySelector('.gw-quiz-form') : document.querySelector('.gw-quiz-form');
		if (!form || typeof galwayAnimConfig === 'undefined') return;

		var bodyEl = form.querySelector('.gw-quiz-body');
		var steps = Array.prototype.slice.call(form.querySelectorAll('.gw-quiz-step[data-gw-step]'));
		var tabs = wrap ? Array.prototype.slice.call(wrap.querySelectorAll('.gw-step-tab[data-gw-step-tab]')) : [];
		var backBtn = form.querySelector('.gw-quiz-back');
		var nextBtn = form.querySelector('.gw-quiz-next');
		var submitWrap = form.querySelector('.gw-quiz-submit-wrap');
		var submitNote = form.querySelector('.gw-quiz-submit-note');
		var submitBtn = form.querySelector('.gw-quiz-submit');
		var msgEl = form.querySelector('.gw-quiz-msg');
		var thanksEl = wrap ? wrap.querySelector('.gw-quiz-thanks') : null;
		var resetBtn = wrap ? wrap.querySelector('.gw-quiz-reset') : null;
		var stepperEl = wrap ? wrap.querySelector('.gw-quiz-stepper') : null;
		var introEl = wrap ? wrap.querySelector('.gw-quiz-intro') : null;

		var currentStep = 1;
		var maxStep = steps.length || 3;

		function isSpanishMode() {
			try {
				return window.localStorage.getItem('gw_lang') === 'es' || document.documentElement.classList.contains('translated-ltr');
			} catch (e) {
				return false;
			}
		}

		function setMessage(text, isSuccess) {
			if (!msgEl) return;
			msgEl.textContent = text || '';
			msgEl.classList.toggle('is-success', !!isSuccess);
		}

		function setStep(target) {
			currentStep = Math.max(1, Math.min(maxStep, target));
			steps.forEach(function (st) {
				var num = parseInt(st.getAttribute('data-gw-step'), 10);
				var active = num === currentStep;
				st.hidden = !active;
				st.classList.toggle('is-active', active);
			});
			tabs.forEach(function (tb) {
				var num = parseInt(tb.getAttribute('data-gw-step-tab'), 10);
				var active = num === currentStep;
				tb.classList.toggle('is-active', active);
				tb.classList.toggle('is-completed', num < currentStep);
				tb.setAttribute('aria-selected', active ? 'true' : 'false');
			});
			if (backBtn) backBtn.hidden = currentStep === 1;
			if (nextBtn) nextBtn.hidden = currentStep === maxStep;
			if (submitWrap) submitWrap.hidden = currentStep !== maxStep;
			if (submitNote) submitNote.hidden = currentStep !== maxStep;
			if (bodyEl) bodyEl.scrollTop = 0;
			setMessage('', false);
		}

		tabs.forEach(function (tab) {
			tab.addEventListener('click', function () {
				var target = parseInt(tab.getAttribute('data-gw-step-tab'), 10);
				if (target) setStep(target);
			});
		});

		if (backBtn) {
			backBtn.addEventListener('click', function () {
				setStep(currentStep - 1);
			});
		}
		if (nextBtn) {
			nextBtn.addEventListener('click', function () {
				setStep(currentStep + 1);
			});
		}

		// Preguntas condicionales de destinos (Mainland Ecuador y Galápagos Islands)
		var condMainland = form.querySelector('[data-gw-cond="mainland"]');
		var condGalapagos = form.querySelector('[data-gw-cond="galapagos"]');
		var destChecks = Array.prototype.slice.call(form.querySelectorAll('input[name="destinations[]"]'));

		function toggleConditionalBlock(blockEl, show) {
			if (!blockEl) return;
			blockEl.hidden = !show;
			if (!show) {
				blockEl.querySelectorAll('input[type="checkbox"], input[type="radio"]').forEach(function (inp) {
					inp.checked = false;
				});
			}
		}

		function syncDestinationConditionals() {
			var hasMainland = destChecks.some(function (c) {
				return c.checked && c.getAttribute('data-gw-dest') === 'mainland';
			});
			var hasGalapagos = destChecks.some(function (c) {
				return c.checked && c.getAttribute('data-gw-dest') === 'galapagos';
			});
			toggleConditionalBlock(condMainland, hasMainland);
			toggleConditionalBlock(condGalapagos, hasGalapagos);
		}

		destChecks.forEach(function (chk) {
			chk.addEventListener('change', syncDestinationConditionals);
		});

		// Campo condicional de edades de niños (Q7)
		var childrenInput = form.querySelector('input[name="num_children"]');
		var condChildren = form.querySelector('[data-gw-cond="children"]');
		var childrenAgesInput = form.querySelector('input[name="children_ages"]');

		function syncChildrenAges() {
			var count = childrenInput ? parseInt(childrenInput.value, 10) : 0;
			var show = !isNaN(count) && count > 0;
			if (condChildren) condChildren.hidden = !show;
			if (!show && childrenAgesInput) {
				childrenAgesInput.value = '';
			}
		}

		if (childrenInput) {
			childrenInput.addEventListener('input', syncChildrenAges);
			childrenInput.addEventListener('change', syncChildrenAges);
		}

		// Casilla independiente de orientación de presupuesto (Q11)
		var budgetInput = form.querySelector('input[name="budget_usd"]');
		var budgetGuidance = form.querySelector('input[name="budget_guidance"]');

		function syncBudgetGuidance() {
			if (!budgetInput || !budgetGuidance) return;
			budgetInput.classList.toggle('is-muted-guidance', budgetGuidance.checked);
		}

		if (budgetGuidance) {
			budgetGuidance.addEventListener('change', syncBudgetGuidance);
		}

		// Selector de país con buscador (Q18)
		var picker = form.querySelector('[data-gw-country-picker]');
		var searchInput = picker ? picker.querySelector('.gw-country-search') : null;
		var nativeSelect = picker ? picker.querySelector('select[name="country"]') : null;
		var dropdown = picker ? picker.querySelector('.gw-country-dropdown') : null;
		var countryList = [];
		if (nativeSelect) {
			Array.prototype.slice.call(nativeSelect.options).forEach(function (opt) {
				if (opt.value) countryList.push(opt.value);
			});
		}

		function closeCountryList() {
			if (!dropdown || !searchInput) return;
			dropdown.hidden = true;
			searchInput.setAttribute('aria-expanded', 'false');
		}

		function selectCountry(val) {
			if (!nativeSelect || !searchInput) return;
			nativeSelect.value = val;
			searchInput.value = val;
			closeCountryList();
		}

		function renderCountryList(filterText) {
			if (!dropdown || !searchInput) return;
			var q = String(filterText || '').trim().toLowerCase();
			var matches = q
				? countryList.filter(function (c) { return c.toLowerCase().indexOf(q) !== -1; })
				: countryList;

			dropdown.innerHTML = '';
			if (!matches.length) {
				var emptyBtn = document.createElement('div');
				emptyBtn.className = 'gw-country-option';
				emptyBtn.textContent = isSpanishMode() ? 'Sin coincidencias' : 'No matching countries';
				dropdown.appendChild(emptyBtn);
			} else {
				matches.forEach(function (countryName) {
					var item = document.createElement('button');
					item.type = 'button';
					item.className = 'gw-country-option' + (nativeSelect && nativeSelect.value === countryName ? ' is-selected' : '');
					item.setAttribute('role', 'option');
					item.textContent = countryName;
					item.addEventListener('mousedown', function (e) {
						e.preventDefault();
						selectCountry(countryName);
					});
					dropdown.appendChild(item);
				});
			}
			dropdown.hidden = false;
			searchInput.setAttribute('aria-expanded', 'true');
		}

		if (searchInput && nativeSelect && dropdown) {
			searchInput.addEventListener('focus', function () {
				renderCountryList(searchInput.value);
			});
			searchInput.addEventListener('input', function () {
				var val = searchInput.value.trim();
				var exact = countryList.find(function (c) { return c.toLowerCase() === val.toLowerCase(); });
				nativeSelect.value = exact || '';
				renderCountryList(val);
			});
			searchInput.addEventListener('keydown', function (e) {
				if (e.key === 'Escape') {
					closeCountryList();
				} else if (e.key === 'Enter') {
					var firstOpt = dropdown.querySelector('button.gw-country-option');
					if (!dropdown.hidden && firstOpt) {
						e.preventDefault();
						selectCountry(firstOpt.textContent);
					}
				}
			});
			document.addEventListener('click', function (e) {
				if (picker && !picker.contains(e.target)) {
					closeCountryList();
				}
			});
		}

		function validateStep3() {
			var es = isSpanishMode();
			var first = (form.querySelector('input[name="first_name"]').value || '').trim();
			var last = (form.querySelector('input[name="last_name"]').value || '').trim();
			var email = (form.querySelector('input[name="traveler_email"]').value || '').trim();
			var consent = form.querySelector('input[name="privacy_consent"]').checked;

			if (!first || !last) {
				setMessage(es ? 'Por favor ingresa tu nombre y apellido.' : 'Please enter your first and last name.', false);
				return false;
			}
			if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
				setMessage(es ? 'Por favor ingresa un correo electrónico válido.' : 'Please enter a valid email address.', false);
				return false;
			}
			if (searchInput && nativeSelect && !nativeSelect.value && searchInput.value.trim()) {
				var typed = searchInput.value.trim().toLowerCase();
				var matched = countryList.find(function (c) { return c.toLowerCase() === typed; });
				if (matched) nativeSelect.value = matched;
			}
			if (!nativeSelect || !nativeSelect.value) {
				setMessage(es ? 'Por favor selecciona tu país de residencia de la lista.' : 'Please select your country of residence from the list.', false);
				if (searchInput) searchInput.focus();
				return false;
			}
			if (!consent) {
				setMessage(es ? 'Debes aceptar la Política de Privacidad para enviar tu solicitud.' : 'Please accept the Privacy Policy before submitting.', false);
				return false;
			}
			return true;
		}

		form.addEventListener('submit', function (e) {
			e.preventDefault();
			if (currentStep !== maxStep) {
				setStep(currentStep + 1);
				return;
			}
			if (!validateStep3()) {
				return;
			}

			var es = isSpanishMode();
			var data = new FormData(form);
			data.append('action', 'galway_quiz_submit');
			data.append('nonce', galwayAnimConfig.nonce);

			if (submitBtn) submitBtn.disabled = true;
			setMessage(es ? 'Enviando tu solicitud...' : 'Sending your enquiry...', true);

			fetch(galwayAnimConfig.ajaxUrl, {
				method: 'POST',
				body: data
			})
				.then(function (r) {
					return r.json();
				})
				.then(function (res) {
					if (res && res.success) {
						if (thanksEl) {
							form.hidden = true;
							if (stepperEl) stepperEl.hidden = true;
							if (introEl) introEl.hidden = true;
							thanksEl.hidden = false;
						} else {
							setMessage((res.data && res.data.message) ? res.data.message : 'Thank you for choosing Galway!', true);
						}
					} else {
						setMessage((res && res.data && res.data.message) ? res.data.message : (es ? 'Por favor revisa los campos requeridos.' : 'Please check the required fields.'), false);
					}
				})
				.catch(function () {
					setMessage(es ? 'Error de conexión. Inténtalo nuevamente.' : 'Connection error. Please try again.', false);
				})
				.finally(function () {
					if (submitBtn) submitBtn.disabled = false;
				});
		});

		if (resetBtn) {
			resetBtn.addEventListener('click', function () {
				form.reset();
				if (nativeSelect) nativeSelect.value = '';
				if (searchInput) searchInput.value = '';
				syncDestinationConditionals();
				syncChildrenAges();
				syncBudgetGuidance();
				if (thanksEl) thanksEl.hidden = true;
				if (introEl) introEl.hidden = false;
				if (stepperEl) stepperEl.hidden = false;
				form.hidden = false;
				setStep(1);
			});
		}

		syncDestinationConditionals();
		syncChildrenAges();
		syncBudgetGuidance();
		setStep(1);
	}
})();
