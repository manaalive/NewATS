const Client = require('../models/sequelize/Client');
const ClientEndClientAssociation = require('../models/sequelize/ClientEndClientAssociation');
const { sequelize } = require('../config/database');
const { Op } = require('sequelize');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

// Set up associations
Client.hasMany(ClientEndClientAssociation, {
  foreignKey: 'parentClientId',
  as: 'endClientAssociations'
});

Client.hasMany(ClientEndClientAssociation, {
  foreignKey: 'endClientId',
  as: 'parentClientAssociations'
});

ClientEndClientAssociation.belongsTo(Client, {
  foreignKey: 'parentClientId',
  as: 'parentClient'
});

ClientEndClientAssociation.belongsTo(Client, {
  foreignKey: 'endClientId',
  as: 'endClient'
});

// @desc    Get all clients
// @route   GET /api/clients
// @access  Private
exports.getClients = asyncHandler(async (req, res, next) => {
  try {
    const clients = await Client.findAll({
      where: { isActive: true },
      order: [['name', 'ASC']]
    });

    res.status(200).json({
      success: true,
      count: clients.length,
      data: clients
    });
  } catch (error) {
    console.error('Error fetching clients:', error);
    return next(new ErrorResponse('Error fetching clients', 500));
  }
});

// @desc    Get single client
// @route   GET /api/clients/:id
// @access  Private
exports.getClient = asyncHandler(async (req, res, next) => {
  try {
    const client = await Client.findByPk(req.params.id);

    if (!client) {
      return next(
        new ErrorResponse(`Client not found with id of ${req.params.id}`, 404)
      );
    }

    // If this is an MSP or SI client, fetch associated end clients using junction table
    let endClients = [];
    if (['MSP', 'SI'].includes(client.clientType)) {
      const associations = await ClientEndClientAssociation.findAll({
        where: { 
          parentClientId: req.params.id,
          isActive: true 
        },
        include: [{
          model: Client,
          as: 'endClient',
          where: { isActive: true }
        }],
        order: [['endClient', 'name', 'ASC']]
      });
      
      // Format end clients for response
      endClients = associations.map(association => ({
        id: association.id,
        client: {
          id: association.endClient.id,
          name: association.endClient.name,
          email: association.endClient.email,
          industry: association.endClient.industry,
          contactPerson: association.endClient.contactPerson,
          phone: association.endClient.phone,
          address: association.endClient.address,
          website: association.endClient.website
        },
        isActive: association.isActive,
        addedAt: association.createdAt
      }));
    }

    // Add endClients to the response
    const clientData = client.toJSON();
    clientData.endClients = endClients;

    res.status(200).json({
      success: true,
      data: clientData
    });
  } catch (error) {
    console.error('Error fetching client:', error);
    return next(new ErrorResponse('Error fetching client', 500));
  }
});

// @desc    Create client
// @route   POST /api/clients
// @access  Private (Admin/Manager)
exports.createClient = asyncHandler(async (req, res, next) => {
  try {
    console.log('Creating client with data:', req.body);
    
    // Clean up the data to handle empty strings for integer fields
    const clientData = { ...req.body };
    
    // Convert empty strings to null or default values for integer fields
    if (clientData.defaultCurrency === '' || clientData.defaultCurrency === null || clientData.defaultCurrency === undefined) {
      clientData.defaultCurrency = 1; // Default to currency ID 1
    }
    
    if (clientData.addedBy === '' || clientData.addedBy === null || clientData.addedBy === undefined) {
      clientData.addedBy = req.user?.id || 1; // Use logged-in user ID or default to 1
    }
    
    // Convert string numbers to integers
    if (typeof clientData.defaultCurrency === 'string') {
      clientData.defaultCurrency = parseInt(clientData.defaultCurrency) || 1;
    }
    
    if (typeof clientData.addedBy === 'string') {
      clientData.addedBy = parseInt(clientData.addedBy) || req.user?.id || 1;
    }
    
    console.log('Cleaned client data:', clientData);
    
    const client = await Client.create(clientData);

    console.log('Client created successfully:', client.toJSON());

    res.status(201).json({
      success: true,
      data: client
    });
  } catch (error) {
    console.error('Detailed error creating client:', {
      name: error.name,
      message: error.message,
      sql: error.sql,
      parameters: error.parameters,
      stack: error.stack
    });
    
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return next(new ErrorResponse('Client name already exists', 400));
    }
    
    // Handle validation errors
    if (error.name === 'SequelizeValidationError') {
      const message = error.errors.map(err => err.message).join(', ');
      return next(new ErrorResponse(message, 400));
    }
    
    // Handle foreign key constraint errors
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return next(new ErrorResponse('Invalid reference to user or currency', 400));
    }
    
    // Handle database connection errors
    if (error.name === 'SequelizeConnectionError') {
      return next(new ErrorResponse('Database connection error', 500));
    }
    
    return next(new ErrorResponse(`Error creating client: ${error.message}`, 500));
  }
});

// @desc    Update client
// @route   PUT /api/clients/:id
// @access  Private (Admin/Manager)
exports.updateClient = asyncHandler(async (req, res, next) => {
  try {
    const client = await Client.findByPk(req.params.id);

    if (!client) {
      return next(
        new ErrorResponse(`Client not found with id of ${req.params.id}`, 404)
      );
    }

    const updatedClient = await client.update(req.body);

    res.status(200).json({
      success: true,
      data: updatedClient
    });
  } catch (error) {
    console.error('Error updating client:', error);
    
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return next(new ErrorResponse('Client name already exists', 400));
    }
    
    // Handle validation errors
    if (error.name === 'SequelizeValidationError') {
      const message = error.errors.map(err => err.message).join(', ');
      return next(new ErrorResponse(message, 400));
    }
    
    return next(new ErrorResponse('Error updating client', 500));
  }
});

// @desc    Delete client
// @route   DELETE /api/clients/:id
// @access  Private (Admin)
exports.deleteClient = asyncHandler(async (req, res, next) => {
  try {
    const client = await Client.findByPk(req.params.id);

    if (!client) {
      return next(
        new ErrorResponse(`Client not found with id of ${req.params.id}`, 404)
      );
    }

    console.log('Attempting to delete client with ID:', req.params.id);
    
    await client.destroy();
    
    console.log('Client deleted successfully');

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Delete error:', error);
    return next(
      new ErrorResponse(`Error deleting client: ${error.message}`, 500)
    );
  }
});

// @desc    Get client analytics
// @route   GET /api/clients/:id/analytics
// @access  Private
exports.getClientAnalytics = asyncHandler(async (req, res, next) => {
  try {
    // For now, return empty analytics data
    res.status(200).json({
      success: true,
      data: {
        totalJobs: 0,
        activeJobs: 0,
        totalApplications: 0,
        hiredCandidates: 0
      }
    });
  } catch (error) {
    console.error('Error fetching client analytics:', error);
    return next(new ErrorResponse('Error fetching client analytics', 500));
  }
});

// @desc    Get available end clients
// @route   GET /api/clients/available-end-clients
// @access  Private
exports.getAvailableEndClients = asyncHandler(async (req, res, next) => {
  try {
    const { parentClientId } = req.query;
    
    console.log('Getting available end clients for parent client:', parentClientId);
    
    // Get all active end clients
    let availableEndClients = await Client.findAll({
      where: {
        clientType: 'End Client',
        isActive: true
      },
      order: [['name', 'ASC']],
      attributes: ['id', 'name', 'email', 'industry', 'contactPerson', 'phone', 'address', 'website', 'created_at']
    });
    
    // If we're editing a specific parent client, exclude end clients already associated with THIS parent
    if (parentClientId) {
      const existingAssociations = await ClientEndClientAssociation.findAll({
        where: {
          parentClientId: parentClientId,
          isActive: true
        },
        attributes: ['endClientId']
      });
      
      const associatedEndClientIds = existingAssociations.map(assoc => assoc.endClientId);
      
      // Filter out already associated end clients
      availableEndClients = availableEndClients.filter(client => 
        !associatedEndClientIds.includes(client.id)
      );
    }
    
    console.log(`Found ${availableEndClients.length} available end clients`);
    
    res.status(200).json({
      success: true,
      count: availableEndClients.length,
      data: availableEndClients
    });
  } catch (error) {
    console.error('Error fetching available end clients:', error);
    return next(new ErrorResponse('Error fetching available end clients', 500));
  }
});

// @desc    Add end client
// @route   POST /api/clients/:id/endclients
// @access  Private (Admin/Manager)
exports.addEndClient = asyncHandler(async (req, res, next) => {
  try {
    const parentClientId = req.params.id;
    const { endClientIds } = req.body;
    
    console.log('Adding end clients to parent client:', { parentClientId, endClientIds });
    
    // Validate parent client exists and is MSP or SI
    const parentClient = await Client.findByPk(parentClientId);
    if (!parentClient) {
      return next(new ErrorResponse('Parent client not found', 404));
    }
    
    if (!['MSP', 'SI'].includes(parentClient.clientType)) {
      return next(new ErrorResponse('Only MSP and SI clients can have associated end clients', 400));
    }
    
    // Validate endClientIds is an array
    if (!Array.isArray(endClientIds) || endClientIds.length === 0) {
      return next(new ErrorResponse('Please provide an array of end client IDs', 400));
    }
    
    // Find the end clients to be associated
    const endClients = await Client.findAll({
      where: {
        id: endClientIds,
        clientType: 'End Client',
        isActive: true
      }
    });
    
    if (endClients.length !== endClientIds.length) {
      return next(new ErrorResponse('One or more end clients not found or invalid', 400));
    }
    
    // Check if any associations already exist for this parent-end client combination
    const existingAssociations = await ClientEndClientAssociation.findAll({
      where: {
        parentClientId: parentClientId,
        endClientId: endClientIds,
        isActive: true
      }
    });
    
    const existingEndClientIds = existingAssociations.map(assoc => assoc.endClientId);
    const newEndClientIds = endClientIds.filter(id => !existingEndClientIds.includes(id));
    
    if (newEndClientIds.length === 0) {
      return next(new ErrorResponse('All selected end clients are already associated with this parent', 400));
    }
    
    // Create new associations using the junction table
    const newAssociations = [];
    for (const endClientId of newEndClientIds) {
      const association = await ClientEndClientAssociation.create({
        parentClientId: parentClientId,
        endClientId: endClientId,
        isActive: true
      });
      
      // Get the end client details for the response
      const endClient = endClients.find(client => client.id === endClientId);
      
      // Format the response
      const formattedClient = {
        id: association.id,
        client: {
          id: endClient.id,
          name: endClient.name,
          email: endClient.email,
          industry: endClient.industry,
          contactPerson: endClient.contactPerson,
          phone: endClient.phone,
          address: endClient.address,
          website: endClient.website
        },
        isActive: association.isActive,
        addedAt: association.createdAt
      };
      
      newAssociations.push(formattedClient);
    }
    
    console.log(`Successfully associated ${newAssociations.length} end clients with parent client ${parentClientId}`);
    
    res.status(200).json({
      success: true,
      message: `Successfully associated ${newAssociations.length} end clients`,
      data: newAssociations
    });
  } catch (error) {
    console.error('Error adding end client:', error);
    return next(new ErrorResponse('Error adding end client', 500));
  }
});

// @desc    Update end client
// @route   PUT /api/clients/:id/endclients/:endClientId
// @access  Private (Admin/Manager)
exports.updateEndClient = asyncHandler(async (req, res, next) => {
  try {
    res.status(501).json({
      success: false,
      error: 'End client management not yet implemented for PostgreSQL'
    });
  } catch (error) {
    console.error('Error updating end client:', error);
    return next(new ErrorResponse('Error updating end client', 500));
  }
});

// @desc    Delete end client
// @route   DELETE /api/clients/:id/endclients/:endClientId
// @access  Private (Admin)
exports.deleteEndClient = asyncHandler(async (req, res, next) => {
  try {
    res.status(501).json({
      success: false,
      error: 'End client management not yet implemented for PostgreSQL'
    });
  } catch (error) {
    console.error('Error deleting end client:', error);
    return next(new ErrorResponse('Error deleting end client', 500));
  }
});
