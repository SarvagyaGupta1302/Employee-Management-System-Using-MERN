import axios from 'axios';
import { useEffect, useState } from 'react';

const AttendanceReport = () => {
	const [report, setReport] = useState({});
	const [limit, setLimit] = useState(5);
	const [skip, setSkip] = useState(0);
	const [dataFilter, setDataFilter] = useState();
	const [loading, setLoading] = useState(false);

	const fetchReport = async () => {
		try {
			setLoading(true);
			const query = new URLSearchParams({ limit, skip });
			if (dataFilter) {
				query.append('date', dataFilter);
			}
			const response = await axios.get(
				`http://localhost:5000/api/attendance/report?${query.toString()}`,
				{
					headers: {
						Authorization: `Bearer ${localStorage.getItem('token')}`,
					},
				},
			);
			console.log(response);
			if (response.data.success) {
				if (skip === 0) {
					setReport(response.data.groupData);
				} else {
					// append new page results to existing report by date key
					setReport((prevData) => {
						const merged = { ...prevData };
						Object.entries(response.data.groupData).forEach(
							([date, records]) => {
								if (merged[date]) {
									merged[date] = [...merged[date], ...records];
								} else {
									merged[date] = records;
								}
							},
						);
						return merged;
					});
				}
			}
			setLoading(false);
		} catch (error) {
			alert(error.message);
		}
	};
	useEffect(() => {
		fetchReport();
	}, [skip, dataFilter]);

	const handleLoadmore = () => {
		// prevent multiple clicks while loading
		if (loading) return;
		setSkip((prevSkip) => prevSkip + limit);
	};

	// reset report when filter changes or limit changes
	useEffect(() => {
		if (skip === 0) {
			setReport({});
		}
	}, [dataFilter, limit]);
	return (
		<div className='min-h-screen p-10 bg-white'>
			<h2 className='text-center text-2xl font-bold'>Attendance Report</h2>
			<div>
				<h2 className='text-xl font-bold'>Filter by Date</h2>
				<input
					type='date'
					className='border bg-gray-100'
					onChange={(e) => {
						setDataFilter(e.target.value);
						setSkip(0);
					}}
				/>
			</div>
			{loading ? (
				<div>Loading... </div>
			) : (
				Object.entries(report).map(([date, record]) => (
					<div className='mt-4 border-b' key={date}>
						<h2 className='text-xl font-semibold'>{date}</h2>
						<table className='text-xs text-gray-700 uppercase bg-gray-200 border-b border-gray-50'>
							<thead className='text-xs text-gray-700 uppercase bg-gray-200 border-b border-gray-50 border'>
								<tr>
									<th className='px-6 py-3'>S No</th>
									<th className='px-6 py-3'>Employee ID</th>
									<th className='px-6 py-3'>Name</th>
									<th className='px-6 py-3'>Department</th>
									<th className='px-6 py-3'>Status</th>
								</tr>
							</thead>
							<tbody>
								{record.map((data, i) => (
									<tr
										key={data.employeeId}
										className='bg-white border-b dark:bg-gray-100 dark:border-gray-200'
									>
										<td className='px-6 py-3'>{i + 1}</td>
										<td className='px-6 py-3'>{data.employeeId}</td>
										<td className='px-6 py-3'>{data.employeeName}</td>
										<td className='px-6 py-3'>{data.departmentName}</td>
										<td className='px-6 py-3'>{data.status}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				))
			)}
			<button
				className='px-4 py-2 border bg-gray-100 text-lg font-semibold'
				onClick={handleLoadmore}
			>
				Load more
			</button>
		</div>
	);
};

export default AttendanceReport;
