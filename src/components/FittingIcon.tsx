import type { OrderItem } from '../domain/order';

type Kind = 'pipe' | 'elbow45' | 'elbow87' | 'tee' | 'coupling' | 'cap' | 'valve';

/** Вид детали узнаём по названию клиента: отдельного поля в данных нет. */
export function fittingKind(name: string): Kind {
  const text = name.toLowerCase();
  if (text.startsWith('отвод')) return text.includes('45°') ? 'elbow45' : 'elbow87';
  if (text.startsWith('тройник')) return 'tee';
  if (text.startsWith('муфта')) return 'coupling';
  if (text.startsWith('заглушка')) return 'cap';
  if (text.startsWith('клапан')) return 'valve';
  return 'pipe';
}

/** Отрезок трубы: тёмная линия чуть длиннее и толще цветной, так получается контур. */
function Tube({ outline, body, width }: { outline: string; body: string; width: number }) {
  return (
    <>
      <path d={outline} className="fitting__outline" strokeWidth={width + 5} />
      <path d={body} className="fitting__body" strokeWidth={width} />
    </>
  );
}

const SHAPES: Record<Kind, (wide: boolean) => React.ReactNode> = {
  pipe: (wide) => (
    <>
      <Tube outline="M18 46 55 9" body="M20 44 53.2 10.8" width={wide ? 17 : 11} />
      <Tube outline="M10.5 53.5 23 41" body="M12.3 51.7 21.2 42.8" width={wide ? 25 : 18} />
    </>
  ),
  elbow45: () => (
    <>
      <Tube outline="M18 46H31L54.5 22.5" body="M18 46H31L52.7 24.3" width={12} />
      <Tube outline="M7 46H21" body="M9.5 46H18.5" width={20} />
    </>
  ),
  elbow87: () => (
    <>
      <Tube outline="M18 47H33Q43 47 43 37V10" body="M18 47H33Q43 47 43 37V12.5" width={12} />
      <Tube outline="M7 47H21" body="M9.5 47H18.5" width={20} />
    </>
  ),
  tee: () => (
    <>
      <path d="M28 46 49.5 19.5" className="fitting__outline" strokeWidth={17} />
      <Tube outline="M18 46H59" body="M18 46H56.5" width={12} />
      <path d="M30 43.5 47.9 21.5" className="fitting__body" strokeWidth={12} />
      <Tube outline="M7 46H21" body="M9.5 46H18.5" width={20} />
    </>
  ),
  coupling: () => (
    <>
      <Tube outline="M9 32H55" body="M11.5 32H52.5" width={23} />
      <Tube outline="M27 32H37" body="M29.5 32H34.5" width={30} />
    </>
  ),
  cap: () => (
    <>
      <Tube outline="M12 32H42" body="M14.5 32H42" width={21} />
      <Tube outline="M39 32H52" body="M41.5 32H49.5" width={31} />
    </>
  ),
  valve: () => (
    <>
      <Tube outline="M5 36H59" body="M7.5 36H56.5" width={12} />
      <Tube outline="M17 33H47" body="M19.5 33H44.5" width={27} />
      <path d="M26 21v24M26 23l12 19" className="fitting__detail" />
    </>
  ),
};

export function FittingIcon({ item }: { item: OrderItem }) {
  const wide = item.clientName.includes('160');
  return (
    <svg
      className={`fitting fitting--${item.status}`}
      viewBox="0 0 64 64"
      width="64"
      height="64"
      aria-hidden="true"
    >
      {SHAPES[fittingKind(item.clientName)](wide)}
    </svg>
  );
}
