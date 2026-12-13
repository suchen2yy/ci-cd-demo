export const seats = Array.from({length:6},(_,id)=>'ABC'[id%3]+(1+Math.floor(id/3)));
export const times = ['14:00', '16:30', '19:00'];
export function plan(time,seat) {
  if (!times.includes(time) || !seats.includes(seat)) throw new Error('请选择有效的场次和座位');
  return {time,seat};
}
export function readPlan(data) {
  try {
    const {time,seat} = JSON.parse(data);
    return plan(time,seat);
  } catch { return null; }
}
export function serviceState(health,api,sha) {
  if (health!=='ok') return '服务检查未通过';
  if (!sha || !api?.commit || api.commit!==sha) return '版本不一致';
  return '服务正常';
}
