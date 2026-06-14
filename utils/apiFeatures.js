class APIFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
  }

  search(fields = []) {
    const searchTerm = this.queryString.search?.trim();
    if (searchTerm && fields.length) {
      this.query = this.query.find({
        $or: fields.map((field) => ({
          [field]: { $regex: searchTerm, $options: 'i' }
        }))
      });
    }
    return this;
  }

  filter(filters = {}) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        this.query = this.query.find({ [key]: value });
      }
    });
    return this;
  }

  paginate(defaultLimit = 5) {
    const page = Math.max(parseInt(this.queryString.page, 10) || 1, 1);
    const limit = Math.max(parseInt(this.queryString.limit, 10) || defaultLimit, 1);
    const skip = (page - 1) * limit;

    this.query = this.query.skip(skip).limit(limit);
    this.pagination = { page, limit };
    return this;
  }
}

module.exports = APIFeatures;
