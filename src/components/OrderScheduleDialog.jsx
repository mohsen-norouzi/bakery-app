import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import {
	availableOrderWindows, bakeryClock, calendarDate, firstOrderDay, monthStart,
	ORDER_WINDOWS, orderDateLabel, shiftDay,
} from "../lib/orderSchedule";
import { buildWhatsAppOrderUrl } from "../lib/whatsapp";
import OrderBankTransfer from "./OrderBankTransfer";
import { ClockIcon, CloseIcon } from "./icons";

const monthName = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const laterDay = (a, b) => a > b ? a : b;

function OrderCalendar({ selected, onSelect, cursor, setCursor, first, today }) {
	const calendar = useRef(null);
	const moveFocus = useRef(false);
	const activeDay = laterDay(cursor, first);
	const start = monthStart(activeDay);
	const next = monthStart(start, 1);
	const offset = (calendarDate(start).getUTCDay() + 6) % 7;
	const length = calendarDate(shiftDay(next, -1)).getUTCDate();
	const days = Array.from({ length }, (_, i) => start.slice(0, 8) + String(i + 1).padStart(2, "0"));
	const month = monthName.format(calendarDate(start));

	useLayoutEffect(() => {
		if (moveFocus.current) {
			calendar.current.querySelector('[tabindex="0"]')?.focus({ preventScroll: true });
			moveFocus.current = false;
		}
	}, [activeDay]);

	function navigate(event, day) {
		const weekday = (calendarDate(day).getUTCDay() + 6) % 7;
		const offsets = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7, Home: -weekday, End: 6 - weekday };
		if (!Object.hasOwn(offsets, event.key)) return;
		event.preventDefault();
		const destination = laterDay(first, shiftDay(day, offsets[event.key]));
		if (destination !== activeDay) {
			moveFocus.current = true;
			setCursor(destination);
		}
	}

	return (
		<div className="order-calendar" ref={calendar}>
			<div className="order-month">
				<button type="button" aria-label="Previous month" disabled={start <= monthStart(first)}
					onClick={() => setCursor(laterDay(first, monthStart(start, -1)))}>‹</button>
				<span aria-live="polite">{month}</span>
				<button type="button" aria-label="Next month" onClick={() => setCursor(next)}>›</button>
			</div>
			<div className="order-weekdays" aria-hidden="true">{weekdays.map(day => <span key={day}>{day}</span>)}</div>
			<div className="order-days" role="group" aria-label={month}
				style={{ "--weeks": Math.ceil((offset + length) / 7) }}>
				{days.map((day, i) => (
					<button key={day} type="button" disabled={day < first} tabIndex={day === activeDay ? 0 : -1}
						style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
						aria-label={orderDateLabel(day)} aria-pressed={day === selected}
						aria-current={day === today ? "date" : undefined}
						onFocus={() => setCursor(day)} onKeyDown={event => navigate(event, day)}
						onClick={() => { setCursor(day); onSelect(day); }}>
						{i + 1}
					</button>
				))}
			</div>
		</div>
	);
}

export default function OrderScheduleDialog({ ref, items, total }) {
	const panel = useRef(null);
	const sign = useRef(null);
	const pressedBackdrop = useRef(false);
	const [open, setOpen] = useState(false);
	const [clock, setClock] = useState(bakeryClock);
	const [cursor, setCursor] = useState(() => firstOrderDay(clock));
	const [day, setDay] = useState("");
	const [chosenWindow, setChosenWindow] = useState(null);
	const [paidItems, setPaidItems] = useState(null);
	const first = firstOrderDay(clock);
	const selected = day >= first ? day : "";
	const available = availableOrderWindows(selected, clock);
	const windowSelected = available.includes(chosenWindow);
	const paid = paidItems === items;
	const handoff = windowSelected && paid
		? new URL(buildWhatsAppOrderUrl(items, [], { date: selected, window: chosenWindow, paid }))
		: null;

	useImperativeHandle(ref, () => ({
		open() {
			const now = bakeryClock();
			const earliest = firstOrderDay(now);
			setClock(now);
			setCursor(laterDay(day, earliest));
			if (day < earliest) setDay("");
			if (!availableOrderWindows(day, now).includes(chosenWindow)) setChosenWindow(null);
			setPaidItems(null);
			setOpen(true);
		},
	}), [day, chosenWindow]);

	useLayoutEffect(() => {
		if (!open) return;
		const dialog = panel.current;
		const header = document.querySelector(".rolling-header");
		const alignHangers = () => {
			const edge = header?.getBoundingClientRect().bottom ?? 0;
			dialog.style.setProperty("--hanger-anchor", `${Math.max(0, edge)}px`);
		};
		alignHangers();
		dialog.showModal();
		const observer = new ResizeObserver(alignHangers);
		if (header) observer.observe(header);
		window.addEventListener("scroll", alignHangers, { passive: true });
		sign.current.getBoundingClientRect();
		dialog.dataset.visible = "";
		return () => {
			observer.disconnect();
			window.removeEventListener("scroll", alignHangers);
			delete dialog.dataset.visible;
			dialog.close();
		};
	}, [open]);

	useEffect(() => {
		if (!open) return;
		const refresh = () => setClock(bakeryClock());
		const timer = window.setInterval(refresh, 30000);
		window.addEventListener("focus", refresh);
		return () => { window.clearInterval(timer); window.removeEventListener("focus", refresh); };
	}, [open]);

	function dismiss() {
		const dialog = panel.current;
		if (!dialog?.hasAttribute("data-visible")) return;
		delete dialog.dataset.visible;
		const slide = sign.current.getAnimations().find(animation => animation.transitionProperty === "transform");
		const finish = () => { if (panel.current === dialog) setOpen(false); };
		if (slide) slide.finished.then(finish, finish);
		else finish();
	}

	function submit(event) {
		if (!handoff) {
			event.preventDefault();
			return;
		}
		const now = bakeryClock();
		if (!availableOrderWindows(selected, now).includes(chosenWindow)) {
			event.preventDefault();
			setClock(now);
			setChosenWindow(null);
		}
	}

	if (!open) return null;
	return (
		<dialog ref={panel} className="order-schedule" aria-labelledby="order-date-heading"
			onCancel={event => { event.preventDefault(); dismiss(); }}
			onPointerDown={event => { pressedBackdrop.current = event.target === event.currentTarget; }}
			onClick={event => { if (pressedBackdrop.current && event.target === event.currentTarget) dismiss(); }}>
			<form ref={sign} className="order-schedule-sign" action={handoff && handoff.origin + handoff.pathname}
				method="get" target="_blank" rel="noopener noreferrer" onSubmit={submit}>
				<div className="order-schedule-paper">
					<div className="order-sign-studs" aria-hidden="true"><i /><i /><i /><i /></div>
					<div className="order-schedule-scroll">
						<h2 id="order-date-heading" tabIndex="-1" autoFocus>Choose a date</h2>
						<button type="button" className="order-schedule-close" aria-label="Close calendar" onClick={dismiss}><CloseIcon /></button>
						<OrderCalendar selected={selected} first={first} today={clock.today} cursor={cursor} setCursor={setCursor}
							onSelect={value => {
								if (value !== day) setChosenWindow(null);
								setDay(value);
							}} />
						<div className="order-time-area">
							<div className="order-windows" role="group" aria-label="Preferred time window in Barcelona time">
								{ORDER_WINDOWS.map(slot => (
									<button type="button" key={slot.start} disabled={!available.includes(slot)}
										aria-pressed={slot === chosenWindow && windowSelected}
										aria-label={`${slot.start} to ${slot.end}`} onClick={() => setChosenWindow(slot)}>
										{slot.start.slice(0, 2)}–{slot.end.slice(0, 2)}
									</button>
								))}
							</div>
							<p role="status">
								<ClockIcon />
								{selected && !cursor.startsWith(selected.slice(0, 7)) && `${orderDateLabel(selected)} · `}
								{windowSelected && `${chosenWindow.start}–${chosenWindow.end} · `}Barcelona time
							</p>
							<p>Need it sooner? Let me know in the WhatsApp chat.</p>
						</div>
						{windowSelected && <OrderBankTransfer total={total} paid={paid}
							onPaidChange={checked => setPaidItems(checked ? items : null)} />}
						{handoff && <input type="hidden" name="text" value={handoff.searchParams.get("text")} />}
						<button type="submit" className="order-send" disabled={!handoff}>
							Review and send <span aria-hidden="true">→</span>
						</button>
					</div>
				</div>
			</form>
		</dialog>
	);
}
