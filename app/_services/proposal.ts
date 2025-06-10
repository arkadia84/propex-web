// /proposal
// /proposal/:id
import { IRequestProposal, IResponseProposalListApi, IResponseCreateProposal, IRequestProposalVote, IResponseCreateProposalVote } from "../_types/proposal";
import { propexAPI } from "../_libs/axios";
import { IResponseData } from "../_types/global";
import { IProposalDetail } from '../_types/proposal';

interface GetListProposalParams {
  propertyId?: number | string;
  page?: number;
  limit?: number;
  filterKeys?: string;
  filterOperators?: string;
  filterValues?: string;
}

export const getListProposal = async (params: GetListProposalParams = {}) => {
  const filterKeys: string[] = [];
  const filterOperators: string[] = [];
  const filterValues: string[] = [];
  if (params.propertyId) {
    filterKeys.push('propertyId');
    filterOperators.push('=');
    filterValues.push(String(params.propertyId));
  }
  if (params.filterKeys) {
    filterKeys.push(params.filterKeys);
  }
  if (params.filterOperators) {
    filterOperators.push(params.filterOperators);
  }
  if (params.filterValues) {
    filterValues.push(params.filterValues);
  }
  const query = new URLSearchParams();
  if (filterKeys.length) query.append('filterKeys', filterKeys.join(','));
  if (filterOperators.length) query.append('filterOperators', filterOperators.join(','));
  if (filterValues.length) query.append('filterValues', filterValues.join(','));
  if (params.page) query.append('page', String(params.page));
  if (params.limit) query.append('limit', String(params.limit));
  const url = `/proposal?${query.toString()}`;
  return propexAPI.get<IResponseProposalListApi>(url).then(res => res.data);
};

// TODO: Implement getDetailProposal with correct type if needed
export const createProposal = async (data: IRequestProposal) =>
  await propexAPI.post<IResponseData<IResponseCreateProposal>>("/proposal", data).then((res) => res.data);


export const createProposalVote = async (data: IRequestProposalVote) =>
  await propexAPI.post<IResponseData<IResponseCreateProposalVote>>("/proposal/vote", data).then((res) => res.data);

// Get detail proposal by id
export const getDetailProposal = async (id: number | string) => {
  return propexAPI.get<IResponseData<IProposalDetail>>(`/proposal/${id}`).then(res => res.data);
};