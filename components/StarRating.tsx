type StarRatingProps = {
  rate: number | null;
  count: number | null;
};

export function StarRating({ rate, count }: StarRatingProps) {
  if (rate == null || count == null) {
    return <p>Rating unavailable</p>;
  }

  return (
    <p>
      {rate.toFixed(1)} / 5 ({count})
    </p>
  );
}
