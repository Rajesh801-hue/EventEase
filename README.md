\# EventEase – Event Booking Platform



EventEase is a full-stack web application that simplifies event discovery and ticket booking. Users can explore events, book tickets, receive QR-based confirmations, and manage their reservations. Administrators can manage events and monitor bookings through a dedicated dashboard.



\## Features



\### User Features

\- User registration and login.

\- Browse, search, and filter events.

\- View event details, pricing, location, and availability.

\- Book tickets with quantity selection.

\- Receive unique booking codes and QR codes.

\- View and cancel eligible bookings.

\- Automatic ticket availability updates.



\### Admin Features

\- Dedicated admin dashboard.

\- Create, update, and delete events.

\- View all bookings.

\- Monitor users, events, bookings, and confirmed revenue.



\### Additional Features

\- Responsive user interface.

\- JWT-based authentication.

\- Role-based access control.

\- Prevention of ticket overselling.

\- Simulated checkout (no real payment gateway).



\## Technology Stack



| Area | Technologies |

|---|---|

| Frontend | React.js, Vite, CSS |

| Backend | Node.js, Express.js |

| Database | MongoDB Atlas, Mongoose |

| Authentication | JWT, bcryptjs |

| API Communication | Axios |

| QR Codes | qrcode |

| Notifications | React Hot Toast |

| Charts | Recharts |

| Version Control | Git, GitHub |



\## Project Structure



```text

EventEase/

├── backend/

│   ├── config/

│   ├── controllers/

│   ├── middleware/

│   ├── models/

│   ├── routes/

│   ├── seedEvents.js

│   └── server.js

├── frontend/

│   ├── public/

│   └── src/

│       ├── components/

│       ├── context/

│       ├── pages/

│       └── services/

├── .gitignore

└── README.md

```



\## Installation and Setup



\### Prerequisites

\- Node.js and npm

\- MongoDB Atlas account or local MongoDB

\- Git



\### 1. Clone the Repository



```bash

git clone https://github.com/Rajesh801-hue/EventEase.git

cd EventEase

```



\### 2. Backend Setup



```bash

cd backend

npm install

```



Create a `.env` file inside the backend folder:



```env

PORT=5000

MONGO\_URI=your\_mongodb\_connection\_string

JWT\_SECRET=your\_secure\_random\_secret

```



Start the backend:



```bash

node server.js

```



Backend URL: http://localhost:5000



\### 3. Frontend Setup



Open another terminal:



```bash

cd frontend

npm install

npm run dev

```



Frontend URL: http://localhost:5173



\## Admin Access



New registrations receive the default `user` role. To configure an administrator, update the corresponding user's role to `admin` in MongoDB.



\## Booking Workflow



1\. Register or log in.

2\. Browse available events.

3\. Select an event and ticket quantity.

4\. Complete the simulated checkout.

5\. Receive a booking confirmation and QR code.

6\. Manage bookings through My Bookings.



\## Future Enhancements



\- Real payment gateway integration.

\- Email notifications.

\- Event reviews and ratings.

\- Advanced analytics.

\- Cloud deployment.



\## Author



\*\*Rajesh Nakkana\*\*



GitHub: \[Rajesh801-hue](https://github.com/Rajesh801-hue)



\## Repository



\[EventEase – GitHub](https://github.com/Rajesh801-hue/EventEase)


## AI Development Experience – Code0

I used the Code0 VS Code extension during the development of EventEase to review my implementation, identify potential issues, and improve my understanding of full-stack development.

### Development Activities

**1. Code Review and Application Functionality**
- Used Code0 to review the event booking workflow and identify potential implementation issues.
- Independently verified registration, login, event browsing, booking, cancellation, and QR-code generation.
- Outcome: Confirmed the main application workflows and identified areas for improvement.

**2. Backend Security Review**
- Used Code0 to identify potential concerns involving JWT authentication, CORS configuration, input validation, and booking consistency.
- Independently inspected Express routes, authentication middleware, and backend controllers.
- Outcome: Improved my understanding of backend security and restricted CORS to the frontend origin.

**3. Code Quality and Documentation**
- Used Code0 to review code maintainability, error handling, testing, and documentation.
- Independently checked the project structure, README instructions, and application startup process.
- Outcome: Improved project documentation and identified areas for future development.

### Independent Verification

Code0 was used primarily as a code-review assistant. I manually tested the main application workflows, reviewed suggested improvements, and ensured I understood the implementation before making changes.

## Application Screenshots

### Event Details
![Event Details](Screenshots/event%20details.png)

### Booking Page
![Booking Page](Screenshots/booking.png)

### Booking Confirmation
![Booking Confirmation](Screenshots/booking%20confirmation.png)

### Admin Dashboard
![Admin Dashboard](Screenshots/admin%20dashboard.png)

### Admin Bookings
![Admin Bookings](Screenshots/admin%20bookings.png)