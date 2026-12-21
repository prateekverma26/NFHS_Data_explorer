/*
 * NFX.morph(element, html) updates an element's children to match an HTML string
 * while keeping the elements that are already there. That is what lets CSS
 * transitions run (a bar keeps being the same element while its width changes),
 * keeps the cursor in a search box while you type, and leaves an open <details> open.
 *
 * Two attributes steer it:
 *   data-key="..."   elements with different keys are swapped, not updated,
 *                    so a new view plays its entrance animation
 *   data-keep="a b"  attributes that scripts own (for example the map's viewBox);
 *                    morph leaves them alone
 */
(function (NFX) {
  'use strict';

  function same(a, b) {
    if (a.nodeType !== b.nodeType) return false;
    if (a.nodeType !== 1) return true;
    return a.nodeName === b.nodeName && a.getAttribute('data-key') === b.getAttribute('data-key');
  }

  function syncAttributes(from, to) {
    var keep = (to.getAttribute('data-keep') || '').split(' ');
    if (from.nodeName === 'DETAILS') keep.push('open');
    var i, attr;
    for (i = from.attributes.length - 1; i >= 0; i--) {
      attr = from.attributes[i];
      if (!to.hasAttribute(attr.name) && keep.indexOf(attr.name) < 0) from.removeAttribute(attr.name);
    }
    for (i = 0; i < to.attributes.length; i++) {
      attr = to.attributes[i];
      if (keep.indexOf(attr.name) < 0 && from.getAttribute(attr.name) !== attr.value) from.setAttribute(attr.name, attr.value);
    }
    // Form controls show their properties, not their attributes.
    if (from.nodeName === 'INPUT') {
      if (from.type === 'checkbox') from.checked = to.hasAttribute('checked');
      else if (to.hasAttribute('value') && from.value !== to.getAttribute('value')) from.value = to.getAttribute('value');
    }
  }

  function syncChildren(from, to) {
    var a = from.firstChild, b = to.firstChild, nextA, nextB;
    while (b) {
      nextB = b.nextSibling;
      if (!a) {
        from.appendChild(b);
      } else if (same(a, b)) {
        nextA = a.nextSibling;
        syncNode(a, b);
        a = nextA;
      } else {
        nextA = a.nextSibling;
        from.replaceChild(b, a);
        a = nextA;
      }
      b = nextB;
    }
    while (a) {
      nextA = a.nextSibling;
      from.removeChild(a);
      a = nextA;
    }
  }

  function syncNode(from, to) {
    if (from.nodeType !== 1) {
      if (from.nodeValue !== to.nodeValue) from.nodeValue = to.nodeValue;
      return;
    }
    syncAttributes(from, to);
    syncChildren(from, to);
  }

  NFX.morph = function (element, html) {
    var template = document.createElement('template');
    template.innerHTML = html;
    syncChildren(element, template.content);
    // A <select> shows the option named in its data-value attribute.
    var selects = element.querySelectorAll('select[data-value]');
    for (var i = 0; i < selects.length; i++) {
      var value = selects[i].getAttribute('data-value');
      if (selects[i].value !== value) selects[i].value = value;
    }
  };
})(window.NFX = window.NFX || {});
