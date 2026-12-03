import { Badge } from "../../components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";

export type Reservation = {
  id: number;
  equipmentId: number;
  equipmentName: string;
  date: string;
  startTime: string;
  endTime: string;
};

type ReservationTableProps = {
  reservations: Reservation[];
};

export default function ReservationTable({
  reservations,
}: ReservationTableProps) {
  const sortedReservations = [...reservations].sort((a, b) =>
    `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`),
  );

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Equipment</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Start</TableHead>
          <TableHead>End</TableHead>
          <TableHead>Status</TableHead>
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
                <time dateTime={reservation.date}>{reservation.date}</time>
              </TableCell>

              <TableCell>{reservation.startTime}</TableCell>
              <TableCell>{reservation.endTime}</TableCell>

              <TableCell>
                <Badge variant="secondary">Demo booking</Badge>
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell
              colSpan={5}
              className="h-32 text-center text-muted-foreground"
            >
              No reservations yet. Choose equipment to reserve a time.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
