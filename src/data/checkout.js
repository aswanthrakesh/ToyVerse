const read = (key, fallback) => {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    }
    catch {
        return fallback;
    }
};
export const readCoupons = () => read('toy-coupons', [
    { code: 'TOY10', type: 'percent', value: 10, min: 499, max: 500, active: true },
    { code: 'WELCOME50', type: 'fixed', value: 50, min: 299, max: 0, active: true }
]);
export const readSettings = () => read('toy-settings', { standardFee: 99, expressFee: 149, freeThreshold: 999 });
export function quote(subtotal, delivery = 'standard', coupon = '') {
    const c = readCoupons().find(c => c.code === coupon && c.active && subtotal >= c.min);
    const amount = c ? (c.type === 'percent' ? Math.round(subtotal * c.value / 100) : c.value) : 0;
    const discount = Math.min(subtotal, amount, c?.max || Infinity);
    const settings = readSettings();
    const deliveryFee = delivery === 'express' ? settings.expressFee : subtotal >= settings.freeThreshold ? 0 : settings.standardFee;
    return { subtotal, discount, deliveryFee, total: subtotal - discount + deliveryFee };
}
