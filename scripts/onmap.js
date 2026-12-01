/*global H5P*/
/**
 * H5P.OnMap — "Harjutused kaardil".
 *
 * Iga ülesanne saab oma alaminstantsi. Ülesande tüüp on task.type; kui see on
 * tühi, kehtib kogu testi params.type. Sama loogika kehtib ülesande režiimile
 * (task.mode) ja taustapildile (task.background).
 *
 * OnMap joonistab ülesannete sakiriba, sest alaminstantsis on ainult üks
 * ülesanne. Sakiriba ehitatakse ALAMTÜÜBI ENDA klassinimedega ("pom-chips",
 * "fom-chip" jne) ja pannakse alamtüübi enda juure sisse, seega kogu kujundus
 * tuleb alamtüübi CSS-ist — OnMap ei lisa ühtki oma CSS-faili ega klassi.
 * Nupud "Kontrolli", "Õige lahendus", "Minu vastus", "Proovi uuesti" on
 * alamtüübi enda nupud, mis tõstetakse sakiribale.
 */
H5P.OnMap = (function ($, EventDispatcher) {

  var LIBS = {
    place: 'H5P.PlaceOnMap 1.0',
    write: 'H5P.WriteOnMap 1.0',
    draw: 'H5P.DrawOnMap 1.6',
    find: 'H5P.FindOnMap 1.6'
  };

  // Alamtüübi klassiprefiks — kujunduse taaskasutamiseks.
  var PREFIX = { place: 'pom', write: 'wom', draw: 'dom', find: 'fom' };

  function OnMap(params, contentId, extras) {
    EventDispatcher.call(this);
    var self = this;
    self.params = params || {};
    self.contentId = contentId;
    self.extras = extras || {};
    self.tasks = Array.isArray(self.params.tasks) ? self.params.tasks : [];

    var prev = self.extras.previousState || {};
    self.current = (typeof prev.current === 'number' &&
      prev.current >= 0 && prev.current < self.tasks.length) ? prev.current : 0;

    // Kas ülesanded on eri tüüpi või on mõnel oma taustapilt? Kui EI, siis
    // piisab ÜHEST alaminstantsist, millele antakse kõik ülesanded muutmata.
    // Sakid, tulemus ja käitumine tulevad täielikult alamtüübist (nagu 1.0.8),
    // seega on need identsed alamtüübi enda kuvaga. Kui ülesanded on segatüüpi
    // või erineva taustaga, kasutatakse orkestraatorit (üks instants ülesande
    // kohta).
    var types = self.tasks.map(function (t, i) { return self.taskType(i); });
    var mixed = types.some(function (t) { return t !== types[0]; });
    var perTaskBg = self.tasks.some(function (t) { return t && t.background; });
    self.orchestrate = self.tasks.length > 0 && (mixed || perTaskBg);

    if (!self.orchestrate) {
      self.single = self.makeSingle(types[0] || self.params.type || 'find', prev);
      return;
    }

    self.instances = self.tasks.map(function (task, i) {
      var type = self.taskType(i);
      var inst = H5P.newRunnable(
        {
          library: LIBS[type] || LIBS.find,
          params: self.taskParams(i),
          metadata: self.extras.metadata || {}
        },
        self.contentId, undefined, true,
        { parent: self, previousState: (prev.sub || [])[i] }
      );
      // Alaminstants ei tohi ise xAPI-t saata: koondlause saadab OnMap.
      if (inst && typeof inst.check === 'function') {
        var origCheck = inst.check;
        inst.check = function () { return origCheck.call(this, true); };
      }
      return inst;
    });
  }

  OnMap.prototype = Object.create(EventDispatcher.prototype);
  OnMap.prototype.constructor = OnMap;

  /**
   * Ühe alaminstantsi loomine kogu testi jaoks (ühetüübiline sisu). Kõik
   * ülesanded, käitumine, taust ja sissejuhatus antakse edasi MUUTMATA — ainult
   * tüüp fikseeritakse. Kogu kuva (sakid, tulemus, nupud) tuleb alamtüübist.
   */
  OnMap.prototype.makeSingle = function (type, prev) {
    var self = this;
    var p = JSON.parse(JSON.stringify(self.params));
    p.type = type;
    // labelsPosition on nüüd top-level; POM loeb selle behaviour'ist.
    if (self.params.labelsPosition) {
      p.behaviour = p.behaviour || {};
      p.behaviour.labelsPosition = self.params.labelsPosition;
    }
    var inst = H5P.newRunnable(
      { library: LIBS[type] || LIBS.find, params: p, metadata: self.extras.metadata || {} },
      self.contentId, undefined, true,
      { parent: self, previousState: prev.single }
    );
    if (inst && inst.on) {
      inst.on('xAPI', function (event) {
        self.trigger(event);
        // Alamtüübi lausel on vanem (OnMap), mistõttu Moodle ja H5P hinde-
        // salvestus seda ei arvesta. Kui alamtüüp lõpetab ('answered' koos
        // tulemusega), saadab OnMap oma juurlause; ülesannete kaupa tulemused
        // tulevad getXAPIData lastena.
        var st = event && event.data && event.data.statement;
        if (st && st.verb && st.verb.id === 'http://adlnet.gov/expapi/verbs/answered' &&
            st.result && st.object && typeof st.object.id === 'string' &&
            st.object.id.indexOf('?subContentId=') < 0) {
          var score = inst.getScore ? (inst.getScore() || 0) : 0;
          var max = inst.getMaxScore ? (inst.getMaxScore() || 0) : 0;
          self.triggerXAPIScored(score, max, 'answered', true, score >= max);
        }
      });
    }
    return inst;
  };


  // ---------------------------------------------------------------- parameetrid

  /** Ülesande tüüp: ülesande oma või, kui tühi, kogu testi oma. */
  OnMap.prototype.taskType = function (i) {
    var t = this.tasks[i] || {};
    return t.type || this.params.type || 'find';
  };

  /** Ühe ülesande parameetrid: üks ülesanne, oma režiim ja taust. */
  OnMap.prototype.taskParams = function (i) {
    var self = this;
    var task = self.tasks[i] || {};
    var p = JSON.parse(JSON.stringify(self.params));
    p.tasks = [task];
    p.type = self.taskType(i);
    if (task.mode) { p.mode = task.mode; }                  // tühi -> kogu testi oma
    if (task.background) { p.background = task.background; } // tühi -> kogu testi oma
    p.taskDescription = '';           // sissejuhatuse joonistab OnMap üks kord
    p.behaviour = p.behaviour || {};
    p.behaviour.checkMode = 'perTask';
    p.behaviour.resultsDisplay = 'separate';
    p.behaviour.navigation = 'free';
    // Siltide asukoht: per-task oma, muidu kogu testi oma (tühi -> POM-i vaikeväärtus).
    var lp = task.labelsPosition || self.params.labelsPosition;
    if (lp) { p.behaviour.labelsPosition = lp; }
    return p;
  };

  OnMap.prototype.t = function (key, fallback) {
    var l = this.params.l10n || {};
    return (l[key] !== undefined && l[key] !== '') ? l[key] : fallback;
  };

  // ---------------------------------------------------------------- olek

  OnMap.prototype.taskChecked = function (i) {
    var inst = this.instances[i];
    return !!(inst && typeof inst.allChecked === 'function' && inst.allChecked());
  };
  OnMap.prototype.allChecked = function () {
    var self = this;
    return self.tasks.length > 0 && self.tasks.every(function (t, i) {
      return self.taskChecked(i);
    });
  };
  OnMap.prototype.taskAnswered = function (i) {
    var inst = this.instances[i];
    if (!inst) { return false; }
    if (typeof inst.canCheckNow === 'function') { return !!inst.canCheckNow(); }
    return typeof inst.getAnswerGiven === 'function' ? !!inst.getAnswerGiven() : false;
  };
  OnMap.prototype.allAnswered = function () {
    var self = this;
    return self.tasks.length > 0 && self.tasks.every(function (t, i) {
      return self.taskAnswered(i) || self.taskChecked(i);
    });
  };
  OnMap.prototype.canFinish = function () {
    return this.allAnswered() && !this.allChecked();
  };

  // ---------------------------------------------------------------- attach

  OnMap.prototype.attach = function ($container) {
    var self = this;
    self.rootContainer = $container[0] || $container.get(0);

    // Ühetüübiline sisu: alamtüüp saab konteineri endale, OnMap ei joonista
    // midagi. Lisab ainult "Lõpeta test" nupu alamtüübi enda nupureale.
    if (self.single) {
      if (self.single.attach) { self.single.attach($container); }
      self.addFinishButton($container, self.single);
      self.forwardResize(self.single);
      self.addFullScreenButton(self.rootContainer);
      return;
    }

    var container = self.rootContainer;
    container.innerHTML = '';

    if (!self.tasks.length) { return; }

    self.panels = [];
    self.chipRows = [];
    self.totalEls = [];

    self.instances.forEach(function (inst, i) {
      var panel = document.createElement('div');
      container.appendChild(panel);
      self.panels.push(panel);

      if (inst && inst.attach) { inst.attach(H5P.jQuery(panel)); }
      self.decorate(inst, i);
      self.forwardResize(inst);
    });

    self.setCurrent(self.current);
    self.addFullScreenButton(container);
  };

  // ------------------------------------------------------------- täisekraan

  // Kaks väikest ikooni (sisene / välju) inline-SVG-na — ei vaja CSS-faili
  // ega FontAwesome't. Stiil on samuti inline, sest OnMap ei lisa oma CSS-i.
  var FS_ENTER = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">' +
    '<path fill="currentColor" d="M4 4h6v2H6v4H4V4zm10 0h6v6h-2V6h-4V4zM4 14h2v4h4v2H4v-6zm14 0h2v6h-6v-2h4v-4z"/></svg>';
  var FS_EXIT = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">' +
    '<path fill="currentColor" d="M8 4h2v6H4V8h4V4zm6 0h2v4h4v2h-6V4zM4 14h6v6H8v-4H4v-2zm10 0h6v2h-4v4h-2v-6z"/></svg>';

  OnMap.prototype.addFullScreenButton = function (container) {
    var self = this;
    // H5P-l peab täisekraani-tugi olema; muidu ei lisa nuppu üldse.
    if (!container || typeof H5P === 'undefined' || H5P.canHasFullScreen !== true) { return; }
    if (self._fsBtn) { return; } // ainult üks kord

    if (getComputedStyle(container).position === 'static') {
      container.style.position = 'relative';
    }

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'onmap-fullscreen-button';
    btn.innerHTML = FS_ENTER;
    btn.setAttribute('title', self.t('fullscreenEnter', 'Sisene täisekraani'));
    btn.setAttribute('aria-label', self.t('fullscreenEnter', 'Sisene täisekraani'));
    // Inline-stiil (OnMap ei lisa CSS-faili): tume ümar nurgaikoon paremal üleval.
    btn.style.cssText = 'position:absolute;top:0;right:0;z-index:10;width:2em;height:2em;' +
      'padding:0;border:0;border-radius:0 0 0 100%;cursor:pointer;color:#fff;' +
      'background:rgba(76,68,82,0.85);display:flex;align-items:center;' +
      'justify-content:center;line-height:0;';
    btn.style.paddingLeft = '0.35em';
    btn.style.paddingBottom = '0.35em';

    btn.addEventListener('click', function () {
      if (H5P.isFullscreen === true) {
        H5P.exitFullScreen();
      }
      else {
        H5P.fullScreen(H5P.jQuery(self.rootContainer), self);
      }
    });

    container.appendChild(btn);
    self._fsBtn = btn;

    self.on('enterFullScreen', function () {
      btn.innerHTML = FS_EXIT;
      btn.setAttribute('title', self.t('fullscreenExit', 'Välju täisekraanist'));
      btn.setAttribute('aria-label', self.t('fullscreenExit', 'Välju täisekraanist'));
      self.trigger('resize');
      // Oota, kuni täisekraani paigutus settib (nagu ReadingTraces), siis sobita.
      setTimeout(function () { self.fitFullScreen(true); }, 120);
    });
    // Ekraani pööramisel / mõõtmete muutumisel sobita uuesti.
    if (typeof window !== 'undefined' && window.addEventListener) {
      var reflow = function () {
        if (typeof H5P !== 'undefined' && H5P.isFullscreen === true) {
          setTimeout(function () { self.fitFullScreen(true); }, 120);
        }
      };
      window.addEventListener('resize', reflow);
      window.addEventListener('orientationchange', reflow);
    }
    self.on('exitFullScreen', function () {
      btn.innerHTML = FS_ENTER;
      btn.setAttribute('title', self.t('fullscreenEnter', 'Sisene täisekraani'));
      btn.setAttribute('aria-label', self.t('fullscreenEnter', 'Sisene täisekraani'));
      self.fitFullScreen(false);
      self.trigger('resize');
    });
  };

  // Täisekraanis peab alamtüübi konteiner (.h5p-container.h5p-standalone.h5p-<tüüp>)
  // olema 100% ekraani kõrgusest — kõigi nelja tüübi puhul. Alamtüüp lisab oma
  // klassi konteinerile, kuhu ta attach'itakse: single-rajal on see OnMapi
  // rootContainer, orkestraatoris paneel. Seame kõrguse 100% neile + vahepealsele
  // ahelale, et % kaskaadiks kuni ekraanini. Väljumisel taastame.
  OnMap.prototype.fitFullScreen = function (on) {
    var self = this;
    // Sobitus kutsutakse taimeritest. Täisekraani olekut kontrollitakse siin,
    // taimeri käivitumise hetkel: väljumisel ajastatud hiline taimer ei tohi
    // täisekraani laiust tavavaatesse tagasi panna.
    if (on && !(typeof H5P !== 'undefined' && H5P.isFullscreen === true)) { return; }
    // Ainult nähtav (aktiivne) ülesanne; väljumisel taasta kõik.
    var visible;
    if (!on) { visible = self.single ? [self.single] : (self.instances || []); }
    else if (self.single) { visible = [self.single]; }
    else if (self.instances && self.current != null && self.instances[self.current]) {
      visible = [self.instances[self.current]];
    }
    else { visible = []; }

    for (var k = 0; k < visible.length; k++) {
      var inst = visible[k];
      if (!inst || !inst.root || !inst.mapWrap) { continue; }
      var r = inst.root;
      var wrap = inst.mapWrap;

      if (!on) {
        wrap.style.width = '';
        wrap.style.maxWidth = '';
        wrap.style.maxHeight = '';
        wrap.style.margin = '';
        if (typeof inst.applyImageDisplay === 'function') {
          try { inst.applyImageDisplay(); } catch (e) { /* ignoreeri */ }
        }
        continue;
      }

      // ReadingTracesi muster: arvuta saadaolev KÕRGUS ja sea kaardi laius =
      // kõrgus / kuvasuhe, nii et pilt täidab kõrguse (kuvasuhe säilib, markerid
      // paigas). Mõõtmine toimub alles pärast paigutuse settimist (kutsuja teeb
      // setTimeout). Ainult OnMap; alamtüüpe ei muuda.
      var aspect = inst.aspect || 0.75;              // H / W
      var win = window.innerHeight || 0;
      if (aspect <= 0 || !win) { continue; }

      // "Kõik peale kaardi" = root'i tegelik kõrgus miinus kaardi tegelik kõrgus.
      // Nii on täpselt arvestatud KÕIK veerised (ka kirjelduse sisemise <p>
      // kokkulangevad veerised), polsterdus, raamid ja peidetud elemendid —
      // lapsi ükshaaval liitmata ega parseInt-iga ümardamata.
      var rRect = r.getBoundingClientRect();
      var wRect = wrap.getBoundingClientRect();
      var nonMap = rRect.height - wRect.height;
      // Kaardi raam (üles + alla): max-height piirab ainult sisu, raam tuleb juurde.
      var frame = wrap.offsetHeight - wrap.clientHeight;
      var buffer = 2;

      var avail = Math.floor(win - rRect.top - nonMap - frame - buffer);
      if (avail > 60) {
        wrap.style.width = Math.floor(avail / aspect) + 'px';  // -> kaardi kõrgus <= avail
        wrap.style.maxWidth = '100%';
        wrap.style.maxHeight = avail + 'px';
        wrap.style.margin = '0 auto';
      }
    }
  };

  /**
   * Ehitab ülesannete sakiriba alamtüübi enda klassidega, tõstab alamtüübi
   * nupurea sinna ja peidab alamtüübi enda (ühe-ülesandelise) sakiriba.
   */
  OnMap.prototype.decorate = function (inst, i) {
    var self = this;
    if (!inst || !inst.root) { self.chipRows.push(null); self.totalEls.push(null); return; }
    var p = PREFIX[self.taskType(i)] || 'fom';

    var chips = document.createElement('div');
    chips.className = p + '-chips';
    var tabs = document.createElement('div');
    tabs.className = p + '-tabs';
    chips.appendChild(tabs);

    // Sissejuhatus üks kord, kõige ette.
    if (self.params.taskDescription) {
      var d = document.createElement('div');
      d.className = p + '-description';
      d.innerHTML = self.params.taskDescription;
      inst.root.insertBefore(d, inst.root.firstChild);
    }

    // Alamtüübi enda nupurida ("Kontrolli" jt) tuleb sakiribale.
    if (inst.taskActionsEl) { chips.appendChild(inst.taskActionsEl); }

    // "Lõpeta test" — alamtüübi enda nupp, "Kontrolli" kõrvale paremale.
    if (inst.taskActionsEl && typeof inst.makeButton === 'function') {
      var fin = inst.makeButton(self.t('finish', 'Lõpeta test'), 'primary', function () {
        self.finishTest();
      });
      inst.taskActionsEl.appendChild(fin);
      inst.finishBtn = fin;
    }

    // Alamtüübi oma sakiriba (üks ülesanne) peidetakse.
    if (inst.chipsEl) {
      inst.chipsEl.style.display = 'none';
      inst.root.insertBefore(chips, inst.chipsEl);
    }
    else {
      inst.root.insertBefore(chips, inst.root.firstChild);
    }
    self.chipRows.push(tabs);

    // Kogu testi koondtulemus — alamtüübi ENDA tulemuse asukohta (promptEl,
    // kaardi kohal), kohe alamtüübi resultEl järele.
    var total = document.createElement('div');
    total.className = p + '-result';
    total.style.display = 'none';
    if (inst.resultEl && inst.resultEl.parentNode) {
      inst.resultEl.parentNode.insertBefore(total, inst.resultEl.nextSibling);
    }
    else if (inst.promptEl) { inst.promptEl.appendChild(total); }
    else { inst.root.appendChild(total); }
    self.totalEls.push(total);

    // Alamtüübi refresh() ei tea OnMapi elementidest — uuendame nende järel.
    var origRefresh = inst.refresh;
    if (typeof origRefresh === 'function') {
      inst.refresh = function () {
        var r = origRefresh.apply(this, arguments);
        self.update();
        return r;
      };
    }

    // "Proovi uuesti" peab lähtestama KOGU TESTI, mitte ainult seda ülesannet.
    // Alamtüübi retry-nupp kutsub inst.resetTask() — suuname selle kogu testi
    // lähtestusele. Algne resetTask säilib (self.resetAllTasks kasutab seda).
    var origReset = inst.resetTask;
    if (typeof origReset === 'function') {
      inst._origReset = function () { return origReset.apply(inst, arguments); };
      inst.resetTask = function () { self.resetAllTasks(); };
    }
  };

  OnMap.prototype.resetAllTasks = function () {
    var self = this;
    (self.instances || []).forEach(function (inst) {
      if (inst && typeof inst._origReset === 'function') { inst._origReset(); }
      else if (inst && typeof inst.resetTask === 'function') { inst.resetTask(); }
    });
    self._scored = false;
    self.setCurrent(0);
  };

  OnMap.prototype.forwardResize = function (inst) {
    var self = this;
    if (!inst || !inst.on) { return; }
    inst.on('resize', function () {
      if (self._resizing) { return; }
      self._resizing = true;
      self.trigger('resize');
      self._resizing = false;
      // Täisekraanis nullib alamtüüp kaardi laiuse oma resize'l — rakenda
      // kõrguse-sobitus uuesti (OnMapist, alamtüüpi puutumata).
      if (typeof H5P !== 'undefined' && H5P.isFullscreen === true) {
        setTimeout(function () { self.fitFullScreen(true); }, 0);
      }
    });
  };

  /**
   * Muudab kloonitud saki klassiprefiksi (nt "fom-") paneeli omaks (nt "pom-"),
   * et alamtüübi CSS (mis on skoobitud .h5p-<tüüp> alla) rakenduks õigesti.
   * Saki STRUKTUUR ja SISU (numbriring, edenemine, ✓/✗) jäävad muutmata.
   */
  OnMap.prototype.reprefix = function (root, from, to) {
    if (from === to || !root) { return; }
    var els = [root].concat(Array.prototype.slice.call(root.querySelectorAll('*')));
    els.forEach(function (el) {
      if (!el.className || typeof el.className !== 'string') { return; }
      el.className = el.className.split(/\s+/).map(function (c) {
        return (c.indexOf(from + '-') === 0) ? (to + '-' + c.slice(from.length + 1)) : c;
      }).join(' ');
    });
  };

  // -------------------------------------------------- "Lõpeta test" (ühetüübiline)

  /**
   * Lisab "Lõpeta test" nupu alamtüübi enda nupureale ("Kontrolli" kõrvale).
   * Nupp luuakse alamtüübi enda makeButton'iga — kujundus tuleb alamtüübist.
   */
  OnMap.prototype.addFinishButton = function ($container, inst) {
    var self = this;
    if (!inst || !inst.taskActionsEl || typeof inst.makeButton !== 'function') { return; }
    var fin = inst.makeButton(self.t('finish', 'Lõpeta test'), 'primary', function () {
      if (!self.singleCanFinish(inst)) { return; }
      if (Array.isArray(inst.checkedTasks)) {
        inst.checkedTasks = inst.tasks.map(function () { return true; });
      }
      if (typeof inst.check === 'function') { inst.check(); }
      self.updateSingleFinish(inst);
    });
    inst.taskActionsEl.appendChild(fin);
    self._finBtn = fin;

    var origRefresh = inst.refresh;
    if (typeof origRefresh === 'function') {
      inst.refresh = function () {
        var r = origRefresh.apply(this, arguments);
        self.updateSingleFinish(inst);
        return r;
      };
    }
    var el = $container[0] || ($container.get && $container.get(0));
    if (el && el.addEventListener) {
      ['pointerup', 'keyup', 'change', 'input'].forEach(function (evt) {
        el.addEventListener(evt, function () {
          setTimeout(function () { self.updateSingleFinish(inst); }, 0);
        });
      });
    }
    self.updateSingleFinish(inst);
  };

  /** "Lõpeta test" on saadaval, kui kõigile vastatud ja test pooleli. */
  OnMap.prototype.singleCanFinish = function (inst) {
    if (!inst || !inst.tasks || !inst.tasks.length) { return false; }
    if (typeof inst.allChecked === 'function' && inst.allChecked()) { return false; }
    if (typeof inst.taskAnswered !== 'function') { return false; }
    return inst.tasks.every(function (t, i) { return inst.taskAnswered(i); });
  };

  OnMap.prototype.updateSingleFinish = function (inst) {
    if (this._finBtn) {
      this._finBtn.style.display = this.singleCanFinish(inst) ? '' : 'none';
    }
  };

  // ---------------------------------------------------------------- renderdus

  OnMap.prototype.setCurrent = function (i) {
    var self = this;
    self.current = i;
    self.panels.forEach(function (panel, k) {
      panel.style.display = (k === i) ? '' : 'none';
    });
    self.update();
    if (typeof window !== 'undefined' && window.dispatchEvent) {
      try { window.dispatchEvent(new Event('resize')); } catch (e) { /* vanem brauser */ }
    }
    self.trigger('resize');
    // Täisekraanis: äsja nähtavaks saanud ülesanne tuleb ümber mõõta
    // (peidetuna oli mõõt 0). Alamtüüpi ei puutu.
    if (typeof H5P !== 'undefined' && H5P.isFullscreen === true) {
      setTimeout(function () { self.fitFullScreen(true); }, 60);
    }
  };

  OnMap.prototype.update = function () {
    var self = this;
    if (self._updating || !self.chipRows) { return; }
    self._updating = true;

    var free = (self.params.behaviour || {}).navigation !== 'fixed';
    var firstUnchecked = self.tasks.length;
    for (var k = 0; k < self.tasks.length; k++) {
      if (!self.taskChecked(k)) { firstUnchecked = k; break; }
    }

    // Sakiriba ehitatakse ainult nähtavale paneelile, KLOONIDES iga ülesande
    // alamtüübi ENDA saki (numbriring + edenemine / ✓ ✗). OnMap ise sakki ei
    // joonista — kloonile seatakse ainult number (i+1), aktiivsus ja klikk.
    self.chipRows.forEach(function (tabs, panelIndex) {
      if (!tabs || panelIndex !== self.current) { return; }
      var P = PREFIX[self.taskType(panelIndex)] || 'fom';
      tabs.innerHTML = '';
      self.tasks.forEach(function (task, ti) {
        var inst = self.instances[ti];
        var src = (inst && inst.tabsEl) ? inst.tabsEl.firstElementChild : null;
        var chip;
        if (src) {
          chip = src.cloneNode(true);
          self.reprefix(chip, PREFIX[self.taskType(ti)] || 'fom', P);
        }
        else {
          chip = document.createElement('button');
          chip.type = 'button';
          chip.className = P + '-chip';
        }
        var num = chip.querySelector('.' + P + '-chip-num');
        if (num) { num.textContent = ti + 1; }
        if (chip.classList) {
          chip.classList.remove(P + '-chip-active');
          if (ti === self.current) { chip.classList.add(P + '-chip-active'); }
        }
        chip.disabled = free ? false : (ti > firstUnchecked);
        chip.addEventListener('click', function () {
          if (!chip.disabled) { self.setCurrent(ti); }
        });
        tabs.appendChild(chip);
      });
    });

    // "Lõpeta test" nähtavus
    self.instances.forEach(function (inst) {
      if (inst && inst.finishBtn) {
        inst.finishBtn.style.display = self.canFinish() ? '' : 'none';
      }
    });

    // Koondtulemus tuleb ülesande tulemuse ASEMELE (mitte lisaks): kui test on
    // läbi, peidetakse alamtüübi enda ülesande-tulemus ja samasse kohta
    // kuvatakse koondtulemus. Muidu jääb alamtüübi enda kuva puutumata.
    var done = self.allChecked();
    var text = done ? self.t('result', 'Said @score punkti @total-st.')
      .replace('@score', self.getScore()).replace('@total', self.getMaxScore()) : '';
    self.instances.forEach(function (inst, i) {
      var total = self.totalEls[i];
      if (total) {
        total.textContent = text;
        total.style.display = done ? '' : 'none';
      }
      if (inst && inst.resultEl && done) {
        inst.resultEl.style.display = 'none';
      }
    });

    if (done && !self._scored) {
      self._scored = true;
      self.triggerXAPIScored(self.getScore(), self.getMaxScore(), 'answered', true,
        self.getScore() >= self.getMaxScore());
    }
    if (!done) { self._scored = false; }

    self._updating = false;
  };

  // ---------------------------------------------------------------- tegevused

  OnMap.prototype.finishTest = function () {
    var self = this;
    if (!self.canFinish()) { return; }
    self.instances.forEach(function (inst, i) {
      if (inst && typeof inst.check === 'function' && !self.taskChecked(i)) {
        inst.check();
      }
    });
    self.update();
  };

  OnMap.prototype.showSolutions = function () {
    if (this.single) { if (this.single.showSolutions) { this.single.showSolutions(); } return; }
    this.instances.forEach(function (inst) {
      if (inst && typeof inst.showSolutions === 'function') { inst.showSolutions(); }
    });
  };

  OnMap.prototype.resetTask = function () {
    var self = this;
    if (self.single) { if (self.single.resetTask) { self.single.resetTask(); } return; }
    self.resetAllTasks();
  };

  // ---------------------------------------------------------------- skoor / olek

  OnMap.prototype.getScore = function () {
    if (this.single) { return this.single.getScore ? (this.single.getScore() || 0) : 0; }
    return this.instances.reduce(function (s, inst) {
      return s + ((inst && inst.getScore) ? (inst.getScore() || 0) : 0);
    }, 0);
  };
  OnMap.prototype.getMaxScore = function () {
    if (this.single) { return this.single.getMaxScore ? (this.single.getMaxScore() || 0) : 0; }
    return this.instances.reduce(function (s, inst) {
      return s + ((inst && inst.getMaxScore) ? (inst.getMaxScore() || 0) : 0);
    }, 0);
  };
  OnMap.prototype.getAnswerGiven = function () {
    if (this.single) { return this.single.getAnswerGiven ? this.single.getAnswerGiven() : false; }
    return this.instances.some(function (inst) {
      return inst && inst.getAnswerGiven && inst.getAnswerGiven();
    });
  };
  OnMap.prototype.getCurrentState = function () {
    var self = this;
    if (self.single) {
      return { single: self.single.getCurrentState ? self.single.getCurrentState() : undefined };
    }
    return {
      current: self.current || 0,
      sub: self.instances.map(function (inst) {
        return (inst && inst.getCurrentState) ? inst.getCurrentState() : undefined;
      })
    };
  };
  OnMap.prototype.getXAPIData = function () {
    var self = this;
    var xEvent = self.createXAPIEventTemplate('answered');
    var def = xEvent.getVerifiedStatementValue(['object', 'definition']);
    def.description = { 'en-US': self.params.taskDescription || 'Map exercises' };
    def.type = 'http://adlnet.gov/expapi/activities/cmi.interaction';
    // 'compound': koondlause, mille üksikasjad on lastes (ülesannete kaupa).
    def.interactionType = 'compound';
    var score = self.getScore(), max = self.getMaxScore();
    xEvent.setScoredResult(score, max, self, true, score >= max);
    // Lapsed = tulemused ülesannete kaupa (objekti ID "?subContentId=task-N"),
    // et Moodle näitaks neid sama katse ridadena, mitte eraldi katsetena.
    var children = [];
    if (self.single) {
      if (typeof self.single.getXAPITaskStatements === 'function') {
        children = self.single.getXAPITaskStatements(1);
      }
    }
    else {
      (self.instances || []).forEach(function (inst, i) {
        if (inst && typeof inst.getXAPITaskStatements === 'function') {
          children = children.concat(inst.getXAPITaskStatements(i + 1));
        }
      });
    }
    return { statement: xEvent.data.statement, children: children };
  };

  return OnMap;
})(H5P.jQuery, H5P.EventDispatcher);
