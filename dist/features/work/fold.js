var minRun = 4;
var same = (a, b) => a.status === b.status && a.monitored === b.monitored && a.progress === void 0 && b.progress === void 0;
function fold(cells) {
	const one = (c) => ({
		key: c.key,
		cells: [c],
		status: c.status,
		monitored: c.monitored
	});
	if (cells.length <= 24) return cells.map(one);
	const out = [];
	let i = 0;
	while (i < cells.length) {
		const first = cells[i];
		let j = i + 1;
		while (j < cells.length && same(first, cells[j])) j++;
		if (j - i >= minRun) out.push({
			key: `${first.key}…`,
			cells: cells.slice(i, j),
			status: first.status,
			monitored: first.monitored
		});
		else for (let k = i; k < j; k++) out.push(one(cells[k]));
		i = j;
	}
	return out;
}
export { fold };
