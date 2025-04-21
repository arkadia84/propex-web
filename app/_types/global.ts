export interface IResponseList<A> {
  status:  number;
  code:    null;
  message: null;
  data:    Data<A>;
}

export interface Data<T> {
  limit:     number;
  count:     number;
  total:     number;
  page:      number;
  totalPage: number;
  data:      T[];
}