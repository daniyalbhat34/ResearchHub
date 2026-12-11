import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";

export type Reservation = {
  id: number;
  equipmentId: number;
  equipmentName: string;
  date: string;
  startTime: string;
  endTime: string;
};

export default function ReservationTable({
  reservations,
}: {
  reservations: Reservation[];
}) {
  const sortedReservations = [...reservations].sort((a, b) =>
    `${a.date} ${a.startTime}`.localeCompare(
      `${b.date} ${b.startTime}`,
    ),
  );

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Equipment</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Start</TableHead>
          <TableHead>End</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {sortedReservations.length > 0 ? (
          sortedReservations.map((reservation) => (
            <TableRow key={reservation.id}>
              <TableCell className="font-medium">
                {reservation.equipmentName}
              </TableCell>

              <TableCell className="whitespace-nowrap">
                <time dateTime={reservation.date}>
                  {reservation.date}
                </time>
              </TableCell>

              <TableCell className="whitespace-nowrap">
                <time
                  dateTime={`${reservation.date}T${reservation.startTime}`}
                >
                  {reservation.startTime}
                </time>
              </TableCell>

              <TableCell className="whitespace-nowrap">
                <time
                  dateTime={`${reservation.date}T${reservation.endTime}`}
                >
                  {reservation.endTime}
                </time>
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell
              colSpan={4}
              className="h-32 text-center text-muted-foreground"
            >
              No reservations found.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
