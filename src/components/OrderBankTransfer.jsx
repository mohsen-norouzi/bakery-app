import { Check, Copy } from "@phosphor-icons/react";
import { useEffect, useId, useRef, useState } from "react";
import { bankTransfer } from "../lib/bankTransfer";
import { formatEuro } from "../lib/pricing";

const displayIban = bankTransfer.iban.match(/.{1,4}/g).join(" ");

export default function OrderBankTransfer({ total, paid, onPaidChange }) {
	const [feedback, setFeedback] = useState("");
	const manualCopy = useRef(null);
	const confirmationId = useId();
	const receiptHintId = `${confirmationId}-receipt`;

	useEffect(() => {
		if (feedback === "copied") {
			const timer = window.setTimeout(() => setFeedback(""), 2000);
			return () => window.clearTimeout(timer);
		}
		if (feedback === "manual") {
			manualCopy.current.focus();
			manualCopy.current.select();
		}
	}, [feedback]);

	async function copyIban() {
		try {
			await navigator.clipboard.writeText(bankTransfer.iban);
			setFeedback("copied");
		} catch {
			setFeedback("manual");
		}
	}

	return (
		<section className="order-transfer" aria-label="Bank transfer">
			<div className="order-transfer-heading">
				<span>Bank transfer</span>
				<strong aria-label={`Order total ${formatEuro(total)}`}>{formatEuro(total)}</strong>
			</div>
			{bankTransfer.accountHolder && <p>Account holder · {bankTransfer.accountHolder}</p>}
			<button className="order-transfer-copy" type="button" onClick={copyIban}
				aria-label={`Copy IBAN ${displayIban}`}>
				<span dir="ltr">{displayIban}</span>
				<span className="order-transfer-action">
					{feedback === "copied" ? <>Copied <Check aria-hidden="true" /></> : <>Copy <Copy aria-hidden="true" /></>}
				</span>
			</button>
			<span className="sr-only" role="status">{feedback === "copied" ? "IBAN copied" : ""}</span>
			{feedback === "manual" && (
				<label className="order-transfer-manual">
					Copy this IBAN manually
					<input ref={manualCopy} type="text" readOnly value={bankTransfer.iban} dir="ltr" />
				</label>
			)}
			<label className="order-transfer-confirm">
				<input type="checkbox" required checked={paid} aria-labelledby={confirmationId} aria-describedby={receiptHintId}
					onChange={event => onPaidChange(event.target.checked)} />
				<span id={confirmationId}>I’ve paid by bank transfer</span>
				<small className="order-transfer-receipt" id={receiptHintId}>Please send me your receipt on WhatsApp.</small>
			</label>
		</section>
	);
}
