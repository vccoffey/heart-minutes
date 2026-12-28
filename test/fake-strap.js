{
  const slider = Object.assign(document.createElement('input'), { type: 'range', min: 40, max: 200, value: 90, id: 'fakeRate' });
  slider.setAttribute('aria-label', 'Fake heart rate');
  slider.style.cssText = 'position:fixed;left:16px;bottom:12px;width:calc(100% - 32px);z-index:9';
  addEventListener('DOMContentLoaded', () => document.body.append(slider));

  const strap = new EventTarget(), signal = new EventTarget();
  let timer;
  const beat = () => {
    signal.value = new DataView(new Uint8Array([0, +slider.value]).buffer);
    signal.dispatchEvent(new Event('characteristicvaluechanged'));
  };
  signal.startNotifications = async () => { clearInterval(timer); timer = setInterval(beat, 1000); beat(); };
  strap.name = 'Fake strap';
  strap.gatt = {
    connect: async () => ({ getPrimaryService: async () => ({ getCharacteristic: async () => signal }) }),
    disconnect: () => { clearInterval(timer); strap.dispatchEvent(new Event('gattserverdisconnected')); },
  };
  Object.defineProperty(navigator, 'bluetooth', { value: { requestDevice: async () => strap } });
}
