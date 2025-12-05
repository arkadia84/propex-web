export interface IUserProposal {
  id: number;
  name: string | null;
  username: string;
}

export interface IProposalChoice {
  id: number;
  label: string;
  proposalId: number;
  createdAt: string;
  updatedAt: string;
  _count: {
    votes: number;
  };
}

import { DataProperty } from './property';

export interface IProposalDetail {
  id: number;
  title: string;
  votingPeriod: number;
  treshold: number;
  totalWeight: number;
  description: string;
  supportLabel: string;
  rejectLabel: string;
  abstainLabel: string;
  propertyId: number;
  userId: number;
  endedAt: string;
  status: number;
  createdAt: string;
  updatedAt: string;
  property: DataProperty;
  user: IUserProposal;
  totalSupport: number;
  totalReject: number;
  totalAbstain: number;
}

export interface IProposal {
  id: number;
  title: string;
  votingPeriod: number;
  treshold: number;
  totalWeight: number;
  description: string;
  supportLabel: string;
  rejectLabel: string;
  abstainLabel: string;
  propertyId: number;
  userId: number;
  endedAt: string;
  status: number;
  createdAt: string;
  updatedAt: string;
  property: {
    tokenTotal: number;
  };
  user: IUserProposal;
  totalSupport: number;
  totalReject: number;
  totalAbstain: number;
}

export interface IResponseProposalList {
  limit: number;
  count: number;
  total: number;
  page: number;
  totalPage: number;
  data: IProposal[];
}

export interface IResponseProposalListApi {
  status: number;
  code: string | null;
  message: string | null;
  data: IResponseProposalList;
} 

export interface IRequestProposal {
  title: string;
  votingPeriod: number;
  treshold: number;
  description: string;
  supportLabel: string;
  rejectLabel: string;
  abstainLabel: string;
  propertyId: number;
}


export interface IResponseCreateProposal {
  id: number;
  title: string;
  votingPeriod: number;
  treshold: number;
  totalWeight: number;
  description: string;
  supportLabel: string;
  rejectLabel: string;
  abstainLabel: string;
  propertyId: number;
  userId: number;
  endedAt: string;
  status: number;
  createdAt: string;
  updatedAt: string;
}

export interface IRequestProposalVote {
  proposalId: number;
  choice: number;
}

export interface IResponseCreateProposalVote {
  id: number;
  weight: number;
  choiceId: number;
  proposalId: number;
  userId: number;
  createdAt: string;
  updatedAt: string;
}
