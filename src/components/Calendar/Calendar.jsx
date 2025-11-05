import React, { useEffect, useState } from 'react'
import axios from "axios"
import dayjs from 'dayjs'

function Calendar() {
  const today = dayjs();
  const [currentDate, setCurrentDate] = useState(today);
  const [events, setEvents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [eventSidebar, setEventSidebar] = useState(false);

	const startOfMonth = currentDate.startOf("month");
	const endOfMonth = currentDate.endOf("month");
	const startOfWeek = startOfMonth.day();
	const daysInMonth = endOfMonth.date();

	useEffect(() => {
		const getEvents = async() => {
			try {
				const response = await axios.get("/events.json");
				setEvents(response.data);
			}
			catch(err) {
				console.log("Error fetching data", err);
				alert("Data fetching error");
			}
		}

		getEvents();
	}, []);

	const nextMonth = () => {
		setCurrentDate(currentDate.add(1, "month"));
	}

	const previousMonth = () => {
		setCurrentDate(currentDate.subtract(1, "month"));
	}

	const handleMoreEvents = (dateStr) => {
		const filteredEvents = events.filter((e) => e.date === dateStr);
		setSelectedDate({date: dateStr, events: filteredEvents});
		setEventSidebar(true);
	}

	const renderDays = () => {
		const days = [];

		for(let emptyDay = 0; emptyDay < startOfWeek; emptyDay++) {
			days.push(<div key={`empty-${emptyDay}`} className="border-r-2 border-b-2 h-24"></div>)
		}

		for(let day = 1; day <= daysInMonth; day++) {
			const date = currentDate.date(day);
			const dateStr = date.format("YYYY-MM-DD");
			const dayEvents = events.filter((e) => e.date === dateStr);
			const isToday = date.isSame(today, "day");

			days.push(
				<div key={day}
					className={`border-r-2 border-b-2 h-24 flex flex-col justify-between items-center p-1 overflow-hidden transition
    					${isToday ? "bg-blue-100 border-blue-400" : ""}`
					}
				>
					<div className={`text-sm font-semibold
						${isToday ? "text-blue-600 underline" : ""}`}
					>
						{day}
					</div>
					{dayEvents.length > 0 && 
					(<div className="text-xs text-gray-700 mt-1 w-full overflow-hidden text-ellipsis whitespace-nowrap text-center">
						{dayEvents.slice(0, 1).map((event, index) => (
							<div key={index}>
								<div className="font-medium truncate">{event.title}</div>
								<div>
									{event.time} - {event.duration}
								</div>
							</div>
						))}
						{dayEvents.length > 1 && <span onClick={() => handleMoreEvents(dateStr)} className="text-blue-600 font-semibold block mt-1 cursor-pointer">{`+${dayEvents.length - 1} more`}</span>}
					</div>)
					}
				</div>
			);
		}

		return days;
	}

  return (
    <div className="flex flex-col border min-h-screen px-16">
		<div className="flex justify-center gap-10 h-16 items-center">
			<button className="flex justify-center items-center rounded w-10 h-10 cursor-pointer bg-blue-600 hover:bg-blue-800 text-white text-2xl font-bold leading-tight pb-1" onClick={previousMonth}>{`<`}</button>
			<h1 className="text-3xl font-bold">{currentDate.format("MMMM YYYY")}</h1>
			<button className="flex justify-center items-center rounded w-10 h-10 cursor-pointer bg-blue-600 hover:bg-blue-800 text-white text-2xl font-bold leading-tight pb-1" onClick={nextMonth}>{`>`}</button>
		</div>
		<div className="grid grid-cols-7 gap-0 border-t-2 border-l-2">
			{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, index) => (
				<div key={index} className={`border-r-2 text-center font-semibold py-2 bg-gray-700 text-white ${index === 6 ? "border-black" : "border-white"}`}>
					{day}
				</div>
			))}
			{renderDays()}
		</div>

		{eventSidebar && 
			<div onClick={() => {setEventSidebar(false); setSelectedDate(null)}} className="fixed top-0 left-0 h-screen w-screen bg-black/50 backdrop-blur-sm z-[2000]">
				<div onClick={(e) => e.stopPropagation()} className="relative w-[30%] bg-white p-2.5 h-[100vh] overflow-y-auto">
					<div classNam="flex flex-col items-center gap-5">
						<p className="font-bold my-5 text-center">Events on {selectedDate ? dayjs(selectedDate.date).format("MMMM D, YYYY") : ""}</p>
						{selectedDate && selectedDate.events.length > 0 ? (
							selectedDate.events.map((event, idx) => (
							<div
								key={idx}
								className="border rounded-md p-3 mb-3 shadow-sm hover:shadow-md transition"
							>
								<h3 className="font-bold text-blue-700">{event.title}</h3>
								<p className="text-sm text-gray-700 mt-1">
									{event.time} - {event.duration}
								</p>
							</div>
							))
						) : (
							<p className="text-gray-600 mt-4">No events on this date.</p>
						)}
					</div>
					<button onClick={() => {setEventSidebar(false); setSelectedDate(null)}} className="absolute top-[10px] right-[10px] w-[30px] h-[30px] rounded-full text-white font-bold border-none bg-black/30 hover:bg-black/40 cursor-pointer flex items-center justify-center">X</button>
				</div>
			</div>
		}

	</div>
  )
}

export default Calendar